import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Flashcards } from './Flashcards';
import { useAppStore } from '../store/useAppStore';
import { loadBank } from '../data/banks';

await loadBank('java');

const questionText = () => document.querySelector('.rb-question')?.textContent;
const queueLeft = () => Number(document.body.textContent?.match(/(\d+) rămase/)?.[1]);

beforeEach(() => {
  localStorage.clear();
  useAppStore.setState({ progress: {}, reviewLog: [], domain: 'java' });
});

describe('Flashcards', () => {
  it('moves on to the next question after a rating', async () => {
    const user = userEvent.setup();
    render(<Flashcards />, { wrapper: MemoryRouter });
    const first = questionText();
    const before = queueLeft();

    await user.click(screen.getByRole('button', { name: /Arată răspunsul/ }));
    await user.click(screen.getByRole('button', { name: /^Bine/ }));

    expect(questionText()).not.toBe(first);
    expect(queueLeft()).toBe(before - 1);
    expect(useAppStore.getState().reviewLog).toHaveLength(1);
  });

  it('ignores the shortcuts while the category list has focus', () => {
    render(<Flashcards />, { wrapper: MemoryRouter });
    const first = questionText();
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'n', code: 'KeyN' });
    expect(questionText()).toBe(first);
    fireEvent.keyDown(document.body, { key: 'n', code: 'KeyN' }); // elsewhere the shortcut still skips
    expect(questionText()).not.toBe(first);
  });

  it('does not show a rated question again in the same session', async () => {
    const user = userEvent.setup();
    render(<Flashcards />, { wrapper: MemoryRouter });
    const seen = new Set<string | null | undefined>();
    for (let i = 0; i < 4; i++) {
      seen.add(questionText());
      await user.click(screen.getByRole('button', { name: /Arată răspunsul/ }));
      await user.click(screen.getByRole('button', { name: /^Bine/ }));
    }
    expect(seen.size).toBe(4);
  });
});
