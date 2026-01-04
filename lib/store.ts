/**
 * Zustand store for global application state
 * Manages document editing state, chat state, and selection context
 */

import type { Editor } from '@tiptap/react';
import { create } from 'zustand';
import type { Document } from '@/types';

// Selection context interface
export interface SelectionContext {
  selectedText: string;
  parentNodeHtml: string;
  from: number;
  to: number;
}

// Pending enhancement from AI
export interface PendingEnhancement {
  html: string;
  explanation: string;
}

// Store state interface
interface AppStore {
  // Document state
  selectedDocument: Document | null;
  setSelectedDocument: (document: Document | null) => void;

  // Global editor instance
  globalEditor: Editor | null;
  setGlobalEditor: (editor: Editor | null) => void;

  // Chat state
  chatPanelOpened: boolean;
  setChatPanelOpened: (opened: boolean) => void;
  toggleChatPanel: () => void;

  // Selection context
  selectionContext: SelectionContext | null;
  setSelectionContext: (context: SelectionContext | null) => void;

  // Pending enhancement
  pendingEnhancement: PendingEnhancement | null;
  setPendingEnhancement: (enhancement: PendingEnhancement | null) => void;

  // Reset all state (e.g., when navigating away from document)
  resetDocumentState: () => void;
}

export const useAppStore = create<AppStore>((set) => ({
  // Initial state
  selectedDocument: null,
  globalEditor: null,
  chatPanelOpened: false,
  selectionContext: null,
  pendingEnhancement: null,

  // Actions
  setSelectedDocument: (document) => set({ selectedDocument: document }),

  setGlobalEditor: (editor) => set({ globalEditor: editor }),

  setChatPanelOpened: (opened) => set({ chatPanelOpened: opened }),

  toggleChatPanel: () => set((state) => ({ chatPanelOpened: !state.chatPanelOpened })),

  setSelectionContext: (context) => set({ selectionContext: context }),

  setPendingEnhancement: (enhancement) => set({ pendingEnhancement: enhancement }),

  resetDocumentState: () =>
    set({
      selectedDocument: null,
      chatPanelOpened: false,
      selectionContext: null,
      pendingEnhancement: null,
    }),
}));
