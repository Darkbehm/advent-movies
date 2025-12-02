export interface MovieData {
  dia: number;
  pelicula: string;
  descripcion: string;
  snacks: string;
  trailer: string;
  posterUrl: string;
}

export interface AdventCalendarData {
  calendario_adviento_peliculas: MovieData[];
}