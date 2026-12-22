import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

const HOME = 'Pregătește-te pentru interviul tehnic';

beforeEach(() => {
  localStorage.clear();
  window.location.hash = '#/';
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }) as unknown as typeof window.matchMedia;
});
afterEach(cleanup);

describe('App routing', () => {
  it('keeps the page and focuses it when "Sari la conținut" is used', async () => {
    render(<App />);
    await userEvent.setup().click(screen.getByText('Sari la conținut'));
    expect(screen.getByRole('heading', { name: HOME })).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByRole('main'));
    expect(window.location.hash).toBe('#/');
  });

  it('goes home from an address that does not exist', () => {
    window.location.hash = '#/nu-exista';
    render(<App />);
    expect(screen.getByRole('heading', { name: HOME })).toBeInTheDocument();
  });
});
