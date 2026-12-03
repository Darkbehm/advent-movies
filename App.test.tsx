// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import App from './App';
import { movieData } from './data/movies';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  localStorage.clear();
});

it.each([2026, 2027])('shows the visitor’s calendar year in %i', (year) => {
  vi.setSystemTime(new Date(year, 11, 1));

  render(<App />);

  expect(screen.getByText(`Calendario de Adviento ${year}`)).toBeTruthy();
  expect(screen.getByText(`© ${year} darkbehm`)).toBeTruthy();
});

it('keeps watched status separate from reveals and remembers it after reopening the calendar', () => {
  vi.setSystemTime(new Date(2026, 11, 1));
  const movie = movieData.calendario_adviento_peliculas[0];
  const watchedButton = () => screen.getByRole('button', { name: `Vista: ${movie.pelicula}` });
  const view = render(<App />);

  const lockedDoor = screen.getByRole('button', { name: 'Día 2, cerrado' }) as HTMLButtonElement;
  expect(lockedDoor.disabled).toBe(true);
  expect(screen.queryByRole('button', { name: /^Vista:/ })).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Abrir día 1' }));
  expect(watchedButton().getAttribute('aria-pressed')).toBe('false');

  fireEvent.click(screen.getByRole('button', { name: 'Marcar como vista' }));
  expect(watchedButton().getAttribute('aria-pressed')).toBe('true');
  view.unmount();

  const restored = render(<App />);
  expect(watchedButton().getAttribute('aria-pressed')).toBe('true');

  fireEvent.click(watchedButton());
  expect(watchedButton().getAttribute('aria-pressed')).toBe('false');
  expect(screen.queryByRole('button', { name: 'Cerrar detalles' })).toBeNull();
  restored.unmount();

  render(<App />);
  expect(watchedButton().getAttribute('aria-pressed')).toBe('false');
});
