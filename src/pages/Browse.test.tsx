import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Browse } from './Browse';
import { useAppStore } from '../store/useAppStore';
import { loadBank } from '../data/banks';

await loadBank('java');

const scrollIntoView = vi.fn();

beforeEach(() => {
  localStorage.clear();
  useAppStore.setState({ progress: {}, domain: 'java' });
  Element.prototype.scrollIntoView = scrollIntoView;
  window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
});
afterEach(cleanup);

describe('Browse, opened from the robot with ?focus=', () => {
  it('opens the question, scrolls to it and then drops the highlight', async () => {
    render(
      <MemoryRouter initialEntries={['/browse?focus=clean-2']}>
        <Browse />
      </MemoryRouter>,
    );
    expect(document.querySelector('button[aria-expanded="true"]')?.textContent).toContain('SOLID');
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    await waitFor(() => expect(document.querySelector('.animate-found')).toBeNull(), { timeout: 3000 });
  });
});
