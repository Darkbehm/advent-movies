// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import DayCard from './DayCard';
import { movieData } from '../data/movies';

const movie = movieData.calendario_adviento_peliculas[0];
afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); });

it('preserves reveals across remounts without leaking to a new year or movie', () => {
  const view = render(<DayCard movie={movie} year={2026} />);
  fireEvent.click(screen.getByText('Diciembre'));
  expect(screen.getByAltText(movie.pelicula)).toBeTruthy();
  view.unmount();
  const restored = render(<DayCard movie={movie} year={2026} />);
  expect(screen.getByAltText(movie.pelicula)).toBeTruthy();
  restored.unmount();
  const nextYear = render(<DayCard movie={movie} year={2027} />);
  expect(screen.queryByAltText(movie.pelicula)).toBeNull();
  nextYear.unmount();
  render(<DayCard movie={{ ...movie, pelicula: 'Replacement' }} year={2026} />);
  expect(screen.queryByAltText('Replacement')).toBeNull();
});

it('works with corrupt legacy data and blocked storage', () => {
  localStorage.setItem('cardStates', '{broken');
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
  render(<DayCard movie={movie} year={2026} />);
  fireEvent.click(screen.getByText('Diciembre'));
  expect(screen.getByAltText(movie.pelicula)).toBeTruthy();
});

it('does not reveal or open locked cards', () => {
  const select = vi.fn();
  render(<DayCard movie={movie} year={2026} isLocked setSelectedMovie={select} />);
  fireEvent.click(screen.getByText('Diciembre'));
  expect(select).not.toHaveBeenCalled();
  expect(screen.queryByAltText(movie.pelicula)).toBeNull();
});
