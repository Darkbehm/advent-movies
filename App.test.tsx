// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import App from './App';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it.each([2026, 2027])('shows the visitor’s calendar year in %i', (year) => {
  vi.setSystemTime(new Date(year, 11, 1));

  render(<App />);

  expect(screen.getByText(`Calendario de Adviento ${year}`)).toBeTruthy();
  expect(screen.getByText(`© ${year} darkbehm`)).toBeTruthy();
});
