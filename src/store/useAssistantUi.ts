import { create } from 'zustand';

interface AssistantUiState {
  open: boolean;
  openAssistant: () => void;
  closeAssistant: () => void;
}

/** Transient UI state for the "Întreabă-mă" popup — not persisted, shared so every robot instance can open it. */
export const useAssistantUi = create<AssistantUiState>((set) => ({
  open: false,
  openAssistant: () => set({ open: true }),
  closeAssistant: () => set({ open: false }),
}));
