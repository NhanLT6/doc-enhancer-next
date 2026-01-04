/**
 * App Layout Wrapper
 * Provides unified AppShell layout with header for entire app
 */

'use client';

import { AppShell } from '@mantine/core';
import { AppHeader } from './AppHeader';

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <AppShell header={{ height: 70 }}>
      <AppHeader />

      <AppShell.Main>{children}</AppShell.Main>
    </AppShell>
  );
}
