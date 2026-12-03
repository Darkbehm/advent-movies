package main

import (
	"bytes"
	"embed"
	"encoding/csv"
	"encoding/json"
	"fmt"
	"html/template"
	"io/fs"
	"log"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"time"
)

//go:embed data/movies.json templates/*.html static/*
var assets embed.FS

type movie struct {
	Day         int    `json:"dia"`
	Title       string `json:"pelicula"`
	Description string `json:"descripcion"`
	Snack       string `json:"snacks"`
	Trailer     string `json:"trailer"`
	Poster      string `json:"posterUrl"`
	Film        string `json:"-"`
	ReleaseYear string `json:"-"`
	TrailerID   string `json:"-"`
}

var (
	titleWithYear = regexp.MustCompile(`^(.+) \(([0-9]{4})\)$`)
	youtubeID     = regexp.MustCompile(`^[A-Za-z0-9_-]{11}$`)
)

func loadMovies() ([]movie, error) {
	data, err := assets.ReadFile("data/movies.json")
	if err != nil {
		return nil, err
	}

	var catalog struct {
		Movies []movie `json:"calendario_adviento_peliculas"`
	}
	if err := json.Unmarshal(data, &catalog); err != nil {
		return nil, err
	}

	days := make(map[int]bool)
	for i := range catalog.Movies {
		m := &catalog.Movies[i]
		if m.Day < 1 || m.Day > 24 || days[m.Day] {
			return nil, fmt.Errorf("invalid or duplicate Advent day %d", m.Day)
		}
		days[m.Day] = true
		parts := titleWithYear.FindStringSubmatch(m.Title)
		if parts == nil {
			return nil, fmt.Errorf("day %d: use the format Title (YYYY)", m.Day)
		}
		m.Film, m.ReleaseYear = parts[1], parts[2]
		m.TrailerID = trailerID(m.Trailer)
	}
	sort.Slice(catalog.Movies, func(i, j int) bool {
		return catalog.Movies[i].Day < catalog.Movies[j].Day
	})
	return catalog.Movies, nil
}

func trailerID(rawURL string) string {
	u, err := url.Parse(rawURL)
	if err != nil {
		return ""
	}

	var id string
	switch u.Hostname() {
	case "youtu.be":
		id = strings.TrimPrefix(u.Path, "/")
	case "www.youtube.com", "youtube.com", "m.youtube.com":
		id = u.Query().Get("v")
	}
	if youtubeID.MatchString(id) {
		return id
	}
	return ""
}

func render(w http.ResponseWriter, templates *template.Template, name string, data any) {
	var html bytes.Buffer
	if err := templates.ExecuteTemplate(&html, name, data); err != nil {
		log.Print(err)
		http.Error(w, "No se pudo mostrar la página", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Write(html.Bytes())
}

func newHandler() (http.Handler, error) {
	movies, err := loadMovies()
	if err != nil {
		return nil, err
	}
	templates, err := template.ParseFS(assets, "templates/*.html")
	if err != nil {
		return nil, err
	}
	static, err := fs.Sub(assets, "static")
	if err != nil {
		return nil, err
	}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /{$}", func(w http.ResponseWriter, _ *http.Request) {
		render(w, templates, "calendar.html", movies)
	})
	mux.HandleFunc("GET /movies/{day}", func(w http.ResponseWriter, r *http.Request) {
		day, err := strconv.Atoi(r.PathValue("day"))
		if err == nil {
			for _, m := range movies {
				if m.Day == day {
					render(w, templates, "movie.html", m)
					return
				}
			}
		}
		http.NotFound(w, r)
	})
	mux.HandleFunc("GET /letterboxd/list.csv", func(w http.ResponseWriter, _ *http.Request) {
		rows := [][]string{{"Title", "Year"}}
		for _, m := range movies {
			rows = append(rows, []string{m.Film, m.ReleaseYear})
		}

		var file bytes.Buffer
		writer := csv.NewWriter(&file)
		writer.UseCRLF = true
		if err := writer.WriteAll(rows); err != nil {
			http.Error(w, "No se pudo generar el CSV", http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", "text/csv; charset=utf-8")
		w.Header().Set("Content-Disposition", `attachment; filename="cineadviento-letterboxd-lista.csv"`)
		w.Write(file.Bytes())
	})
	mux.Handle("GET /static/", http.StripPrefix("/static/", http.FileServer(http.FS(static))))
	return mux, nil
}

func main() {
	handler, err := newHandler()
	if err != nil {
		log.Fatal(err)
	}
	addr := os.Getenv("ADDR")
	if port := os.Getenv("PORT"); port != "" {
		addr = ":" + port
	}
	if addr == "" {
		addr = ":3000"
	}
	server := &http.Server{
		Addr:              addr,
		Handler:           handler,
		ReadHeaderTimeout: 5 * time.Second,
	}
	log.Printf("CineAdviento listening on %s", addr)
	log.Fatal(server.ListenAndServe())
}
