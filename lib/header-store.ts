/**
 * Header Store - Zustand store for managing app header state
 * Allows pages to dynamically configure header content
 */

import { create } from 'zustand';

export interface HeaderAction {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

interface HeaderStore {
  // Left side
  title: string;
  subtitle?: string;
  showBackButton: boolean;
  onBack?: () => void;

  // Right side actions
  actions: HeaderAction[];

  // Methods to update header
  setHeader: (config: {
    title: string;
    subtitle?: string;
    showBackButton?: boolean;
    onBack?: () => void;
    actions?: HeaderAction[];
  }) => void;

  resetHeader: () => void;
}

const defaultState = {
  title: 'Doc Enhancer',
  subtitle: 'Documents',
  showBackButton: false,
  onBack: undefined,
  actions: [],
};

export const useHeaderStore = create<HeaderStore>((set) => ({
  ...defaultState,

  setHeader: (config) =>
    set({
      title: config.title,
      subtitle: config.subtitle,
      showBackButton: config.showBackButton ?? false,
      onBack: config.onBack,
      actions: config.actions ?? [],
    }),

  resetHeader: () => set(defaultState),
}));
