import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { bankOf } from './data/banks';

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
    expect(await screen.findByRole('heading', { name: HOME })).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByRole('main'));
    expect(window.location.hash).toBe('#/');
  });

  it('goes home from an address that does not exist', async () => {
    window.location.hash = '#/nu-exista';
    render(<App />);
    expect(await screen.findByRole('heading', { name: HOME })).toBeInTheDocument();
  });

  it('loads only the questions of the chosen domain, then those of another one when it is picked', async () => {
    render(<App />);
    await screen.findByRole('heading', { name: HOME });
    expect(bankOf('java')).toBeDefined();
    expect(bankOf('genai')).toBeUndefined();
    await userEvent.setup().selectOptions(screen.getAllByRole('combobox', { name: 'Domeniu' })[0]!, 'genai');
    expect(await screen.findByText(/81 întrebări de GenAI/)).toBeInTheDocument();
  });

  it('opens the progress page, which loads on its own', async () => {
    window.location.hash = '#/dashboard';
    render(<App />);
    expect(await screen.findByText('Încă n-ai niciun istoric', {}, { timeout: 20000 })).toBeInTheDocument();
  }, 30000);
});
