import { ActionIcon, Badge, Card, Group, Menu, Stack, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconDotsVertical, IconExternalLink, IconTrash } from '@tabler/icons-react';
import Link from 'next/link';
import type { Document } from '@/lib/storage';
import { storage } from '@/lib/storage';

interface DocumentCardProps {
  document: Document;
  onRefresh: () => void;
}

export function DocumentCard({ document, onRefresh }: DocumentCardProps) {
  const handleDelete = () => {
    modals.openConfirmModal({
      title: 'Delete Document',
      centered: true,
      children: (
        <Text size="sm">
          Are you sure you want to delete <strong>"{document.name}"</strong>? This action cannot be undone.
        </Text>
      ),
      labels: { confirm: 'Delete', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: () => {
        const success = storage.deleteDocument(document.id);

        if (success) {
          notifications.show({
            title: 'Document Deleted',
            message: `"${document.name}" has been deleted`,
            color: 'blue',
          });
          onRefresh();
        } else {
          notifications.show({
            title: 'Error',
            message: 'Failed to delete document',
            color: 'red',
          });
        }
      },
    });
  };

  const handleOpenConfluence = () => {
    window.open(document.confluenceUrl, '_blank');
  };

  const getStatusBadge = () => {
    if (!document.content) {
      return (
        <Badge color="gray" variant="light">
          Not Loaded
        </Badge>
      );
    }

    // Show metadata badge if available
    if (document.metadata) {
      return (
        <Badge color="blue" variant="light">
          Ready (AI Analyzed)
        </Badge>
      );
    }

    return (
      <Badge color="green" variant="light">
        Ready
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Card component={Link} padding="lg" radius="md" withBorder href={`/document/${document.id}`}>
      <Stack gap="md">
        <Group justify="space-between">
          <div style={{ flex: 1 }}>
            <Group gap="xs" mb="xs">
              <Text fw={600} size="lg">
                {document.name}
              </Text>

              {getStatusBadge()}
            </Group>

            <Text size="sm" c="dimmed" lineClamp={1}>
              {document.confluenceUrl}
            </Text>
          </div>

          <Menu shadow="md" width={200}>
            <Menu.Target>
              <ActionIcon variant="subtle" color="gray">
                <IconDotsVertical size={18} />
              </ActionIcon>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Item leftSection={<IconExternalLink size={16} />} onClick={handleOpenConfluence}>
                Open in Confluence
              </Menu.Item>
              <Menu.Divider />
              <Menu.Item leftSection={<IconTrash size={16} />} color="red" onClick={handleDelete}>
                Delete
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>

        <Group gap="xs">
          <Text size="xs" c="dimmed">
            Created: {formatDate(document.createdAt)}
          </Text>

          {document.updatedAt !== document.createdAt && (
            <Text size="xs" c="dimmed">
              • Updated: {formatDate(document.updatedAt)}
            </Text>
          )}
        </Group>
      </Stack>
    </Card>
  );
}
