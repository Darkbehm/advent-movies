# CineAdviento

A Spanish-language Christmas movie calendar with 24 movies and Honduran snacks.
Go serves the calendar and movie details. HTMX loads each movie's details when
its door is opened.

## Development

Use Go 1.22 or newer.

```sh
go run .
go test ./...
go build -o cineadviento .
```

Open http://localhost:3000. Set `ADDR` to change the listen address. The executable
embeds the templates, scripts, styles, and movie data. Deploy it to a host that
runs a Go HTTP service.

Edit `data/movies.json` to change the lineup. Use `Title (YYYY)` for each
`pelicula` field so the export can provide Letterboxd with a film title and year.

The calendar uses the visitor's local date. The browser saves reveals, watched
status, and half-star ratings per year, day, and movie. Open the app at the same
address and port to keep using progress saved by the React version.

## Letterboxd and Stremio

- **Descargar lista CSV** exports every movie in Advent order. Upload it when
  creating or editing a list on Letterboxd. Review the title and year matches
  before confirming. Publish the list publicly and use its URL as a Stremboxd
  source.
- **Descargar vistas y calificaciones** exports movies marked as watched in the
  current browser, with any ratings. Import it through your Letterboxd account
  settings. The downloaded file has no diary dates.
- Reimport the lineup CSV after changing movies. Stremboxd can pick up changes
  from that same list URL when it refreshes the source.

See [Letterboxd's import guide](https://letterboxd.com/about/importing-data/).
