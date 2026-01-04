/**
 * Unified App Header Component
 * Single header for the entire app, content controlled via Zustand store
 */

'use client';

import { ActionIcon, Anchor, AppShell, Breadcrumbs, Group, Title, Tooltip } from '@mantine/core';
import { IconArrowLeft, IconSparkles } from '@tabler/icons-react';
import { useHeaderStore } from '@/lib/header-store';
import { ThemeToggle } from './ThemeToggle';

export function AppHeader() {
  const { title, subtitle, showBackButton, onBack, actions } = useHeaderStore();

  return (
    <AppShell.Header>
      <Group h="100%" justify="space-between" px="md">
        {/* Left side: Logo/Back button + Title */}
        <Group gap="md">
          {showBackButton && onBack ? (
            <ActionIcon variant="subtle" size="lg" onClick={onBack} aria-label="Back">
              <IconArrowLeft size={20} />
            </ActionIcon>
          ) : (
            <ActionIcon variant="subtle" size="lg" style={{ cursor: 'default' }}>
              <IconSparkles size={28} color="var(--mantine-color-blue-6)" />
            </ActionIcon>
          )}

          <div>
            <Title order={2} size="h3">
              {title}
            </Title>

            {subtitle && (
              <Breadcrumbs separator="›" separatorMargin="xs" mt={2}>
                <Anchor size="xs" c="dimmed">
                  {subtitle}
                </Anchor>
              </Breadcrumbs>
            )}
          </div>
        </Group>

        {/* Right side: Theme toggle + Dynamic actions */}
        <Group gap="xs">
          <ThemeToggle />

          {actions.map((action, index) => (
            <Tooltip key={index} label={action.label}>
              <ActionIcon variant="subtle" onClick={action.onClick}>
                {action.icon}
              </ActionIcon>
            </Tooltip>
          ))}
        </Group>
      </Group>
    </AppShell.Header>
  );
}
