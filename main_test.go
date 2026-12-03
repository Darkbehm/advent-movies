package main

import (
	"encoding/csv"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"testing"
)

func TestLetterboxdList(t *testing.T) {
	movies, err := loadMovies()
	if err != nil {
		t.Fatal(err)
	}
	handler, err := newHandler()
	if err != nil {
		t.Fatal(err)
	}
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, httptest.NewRequest(http.MethodGet, "/letterboxd/list.csv", nil))

	if response.Code != http.StatusOK || !strings.HasPrefix(response.Header().Get("Content-Type"), "text/csv") {
		t.Fatalf("expected CSV download, got status %d and headers %v", response.Code, response.Header())
	}
	if !strings.HasPrefix(response.Header().Get("Content-Disposition"), "attachment;") {
		t.Fatal("expected the CSV to download as an attachment")
	}
	rows, err := csv.NewReader(response.Body).ReadAll()
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) != len(movies)+1 || !slices.Equal(rows[0], []string{"Title", "Year"}) {
		t.Fatalf("expected a Title,Year header and %d films, got %v", len(movies), rows)
	}
	for i, m := range movies {
		row := rows[i+1]
		if row[0]+" ("+row[1]+")" != m.Title {
			t.Fatalf("day %d: expected title and year for %q, got %v", m.Day, m.Title, row)
		}
	}
}
