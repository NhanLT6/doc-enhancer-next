/**
 * ThreadList Component
 * Displays all threads for a document in a sidebar
 */

import { ActionIcon, Badge, Group, Paper, ScrollArea, Stack, Text, Tooltip } from '@mantine/core';
import { IconArchive, IconCheck, IconMapPin, IconMessage } from '@tabler/icons-react';
import type { Thread } from '@/lib/threads';
import { sortThreadsByUpdate } from '@/lib/threads';

interface ThreadListProps {
  threads: Record<string, Thread>;
  activeThreadId: string | null;
  onThreadClick: (threadId: string) => void;
  onScrollToThread?: (threadId: string) => void;
}

export function ThreadList({ threads, activeThreadId, onThreadClick, onScrollToThread }: ThreadListProps) {
  const threadArray = Object.values(threads);
  const sortedThreads = sortThreadsByUpdate(threadArray);

  // Filter out archived threads (optional - can show them in a separate section)
  const activeThreads = sortedThreads.filter((t) => t.status !== 'archived');
  const archivedThreads = sortedThreads.filter((t) => t.status === 'archived');

  const getStatusIcon = (status: Thread['status']) => {
    switch (status) {
      case 'active':
        return <IconMessage size={16} color="var(--mantine-color-blue-6)" />;
      case 'resolved':
        return <IconCheck size={16} color="var(--mantine-color-green-6)" />;
      case 'archived':
        return <IconArchive size={16} color="var(--mantine-color-gray-6)" />;
    }
  };

  const getStatusBadge = (status: Thread['status']) => {
    switch (status) {
      case 'active':
        return (
          <Badge size="xs" variant="light" color="blue">
            Active
          </Badge>
        );
      case 'resolved':
        return (
          <Badge size="xs" variant="light" color="green">
            Resolved
          </Badge>
        );
      case 'archived':
        return (
          <Badge size="xs" variant="light" color="gray">
            Archived
          </Badge>
        );
    }
  };

  const renderThread = (thread: Thread) => {
    const isActive = activeThreadId === thread.id;

    return (
      <Paper
        key={thread.id}
        p="sm"
        withBorder={isActive}
        style={{
          cursor: 'pointer',
          backgroundColor: isActive ? 'var(--mantine-color-blue-0)' : 'var(--mantine-color-gray-0)',
          borderColor: isActive ? 'var(--mantine-color-blue-4)' : undefined,
          transition: 'all 0.15s ease',
        }}
        onMouseEnter={(e) => {
          if (!isActive) {
            e.currentTarget.style.backgroundColor = 'var(--mantine-color-gray-1)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive) {
            e.currentTarget.style.backgroundColor = 'var(--mantine-color-gray-0)';
          }
        }}
        onClick={() => onThreadClick(thread.id)}
      >
        <Stack gap="xs">
          <Group justify="space-between" align="flex-start">
            <Group gap="xs">
              {getStatusIcon(thread.status)}
              {getStatusBadge(thread.status)}
            </Group>
            {onScrollToThread && (
              <Tooltip label="Jump to text">
                <ActionIcon
                  size="xs"
                  variant="subtle"
                  color="gray"
                  onClick={(e) => {
                    e.stopPropagation();
                    onScrollToThread(thread.id);
                  }}
                >
                  <IconMapPin size={14} />
                </ActionIcon>
              </Tooltip>
            )}
          </Group>

          <Text size="sm" lineClamp={2} style={{ fontWeight: 500 }}>
            "{thread.selectedText}"
          </Text>

          <Group gap="xs" justify="space-between">
            <Text size="xs" c="dimmed">
              {thread.messages.length} message{thread.messages.length !== 1 ? 's' : ''}
            </Text>
            <Text size="xs" c="dimmed">
              {new Date(thread.updatedAt).toLocaleDateString()}
            </Text>
          </Group>

          {thread.summary && (
            <Text size="xs" c="dimmed" fs="italic" lineClamp={1}>
              {thread.summary}
            </Text>
          )}
        </Stack>
      </Paper>
    );
  };

  if (threadArray.length === 0) {
    return (
      <Stack align="center" justify="center" p="xl" style={{ height: '100%' }}>
        <IconMessage size={48} color="var(--mantine-color-gray-4)" />
        <Text size="sm" c="dimmed" ta="center">
          No discussions yet
        </Text>
        <Text size="xs" c="dimmed" ta="center">
          Select text and click the message icon to start
        </Text>
      </Stack>
    );
  }

  return (
    <ScrollArea style={{ height: '100%' }}>
      <Stack gap="md" p="md">
        {activeThreads.length > 0 && <Stack gap="xs">{activeThreads.map(renderThread)}</Stack>}

        {archivedThreads.length > 0 && (
          <>
            <Text size="xs" fw={600} c="dimmed" mt="md">
              ARCHIVED ({archivedThreads.length})
            </Text>
            <Stack gap="xs">{archivedThreads.map(renderThread)}</Stack>
          </>
        )}
      </Stack>
    </ScrollArea>
  );
}
