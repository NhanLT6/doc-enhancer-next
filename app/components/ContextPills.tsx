/**
 * ContextPills Component
 * Shows the current context for AI enhancement (document + optional selection)
 */

import { ActionIcon, Badge, Group } from '@mantine/core';
import { IconFile, IconSelector, IconX } from '@tabler/icons-react';

export interface ContextPill {
  id: string;
  type: 'document' | 'selection';
  label: string;
  removable: boolean;
}

interface ContextPillsProps {
  pills: ContextPill[];
  onRemove: (pillId: string) => void;
}

function ContextPills({ pills, onRemove }: ContextPillsProps) {
  const getIcon = (type: ContextPill['type']) => {
    switch (type) {
      case 'document':
        return <IconFile size={14} />;
      case 'selection':
        return <IconSelector size={14} />;
    }
  };

  return (
    <Group gap="xs" style={{ padding: '0.5rem', backgroundColor: 'var(--mantine-color-gray-0)' }}>
      <div
        style={{
          fontSize: '0.7rem',
          color: 'var(--mantine-color-gray-6)',
        }}
      >
        Context:
      </div>

      {pills.map((pill) => (
        <Badge
          key={pill.id}
          variant="light"
          color={pill.type === 'document' ? 'blue' : 'violet'}
          leftSection={getIcon(pill.type)}
          rightSection={
            pill.removable ? (
              <ActionIcon size="xs" variant="transparent" color="gray" onClick={() => onRemove(pill.id)}>
                <IconX size={10} />
              </ActionIcon>
            ) : undefined
          }
          style={{
            paddingRight: pill.removable ? '0.25rem' : undefined,
          }}
        >
          {pill.label}
        </Badge>
      ))}
    </Group>
  );
}

export default ContextPills;
