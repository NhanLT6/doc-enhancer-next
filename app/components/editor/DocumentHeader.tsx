/**
 * DocumentHeader Component
 * Header bar for document editing view
 * Shows back button, document name, and chat toggle
 */

import { ActionIcon, Group, Title } from '@mantine/core';
import { IconArrowLeft, IconMessageCircle } from '@tabler/icons-react';
import { ThemeToggle } from '../ThemeToggle';

interface DocumentHeaderProps {
  documentName: string;
  onBack: () => void;
  onToggleChat: () => void;
}

export function DocumentHeader({ documentName, onBack, onToggleChat }: DocumentHeaderProps) {
  return (
    <Group
      h={60}
      px="md"
      justify="space-between"
      style={{
        borderBottom: '1px solid var(--mantine-color-gray-3)',
        flexShrink: 0,
      }}
    >
      {/* Left: Back button + Document name */}
      <Group gap="sm">
        <ActionIcon variant="subtle" size="lg" onClick={onBack} aria-label="Back to dashboard">
          <IconArrowLeft size={20} />
        </ActionIcon>
        <Title order={3} size="h4">
          {documentName}
        </Title>
      </Group>

      {/* Right: Theme toggle and AI chat */}
      <Group gap="xs">
        <ThemeToggle />

        <ActionIcon variant="subtle" size="lg" onClick={onToggleChat} aria-label="Toggle AI chat">
          <IconMessageCircle size={20} />
        </ActionIcon>
      </Group>
    </Group>
  );
}
