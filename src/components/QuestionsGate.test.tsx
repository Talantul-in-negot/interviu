import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QuestionsGate } from './QuestionsGate';

vi.mock('../data/banks', () => ({ bankOf: () => undefined, loadBank: () => Promise.reject(new Error('offline')) }));

describe('QuestionsGate', () => {
  it('says what to do when the questions cannot be downloaded, instead of an empty page', async () => {
    render(<QuestionsGate domain="ml">pagina</QuestionsGate>);
    expect(screen.getByRole('status')).toHaveTextContent('Se încarcă întrebările');
    expect(await screen.findByRole('alert')).toHaveTextContent('Progresul tău e păstrat');
    expect(screen.queryByText('pagina')).toBeNull();
  });
});
