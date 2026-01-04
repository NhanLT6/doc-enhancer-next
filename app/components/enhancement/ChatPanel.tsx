/**
 * ChatPanel Component
 * AI chat interface for document enhancement and discussion
 * Now integrated with @ai-sdk/react's useChat hook (AI SDK 6.0+)
 */

import type { UIMessage } from '@ai-sdk/react';
import { ActionIcon, Blockquote, Box, Button, Group, Paper, ScrollArea, Stack, Text, TextInput } from '@mantine/core';
import { IconCheck, IconQuote, IconSend, IconX } from '@tabler/icons-react';
import { useEffect, useRef } from 'react';
import ReactDiffViewer from 'react-diff-viewer-continued';
import ContextPills from '@/app/components/ContextPills';

interface ChatPanelProps {
  selectedText: string | null; // Currently selected text (dynamic)
  messages: UIMessage[]; // Messages from useChat hook (AI SDK 5.0+)
  input: string; // Current input (manually managed)
  isLoading: boolean; // Loading state (derived from status)
  pendingEnhancement: { html: string; explanation: string } | null; // Pending enhancement from tool call
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onApplyEnhancement: () => void;
  onRejectEnhancement: () => void;
  onClose: () => void;
}

export function ChatPanel({
  selectedText,
  messages,
  input,
  isLoading,
  pendingEnhancement,
  onInputChange,
  onSubmit,
  onApplyEnhancement,
  onRejectEnhancement,
  onClose,
}: ChatPanelProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  // biome-ignore lint/correctness/useExhaustiveDependencies: only trigger on message count change
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollArea = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollArea) {
        scrollArea.scrollTop = scrollArea.scrollHeight;
      }
    }
  }, [messages?.length]);

  // Focus input when chat opens
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const renderMessage = (msg: UIMessage) => {
    const isUser = msg.role === 'user';

    // Extract text content from message parts (AI SDK 6.0+)
    const textContent = msg.parts
      .filter((part): part is { type: 'text'; text: string } => part.type === 'text' && 'text' in part)
      .map((part) => part.text)
      .join('\n');

    // Skip messages with no text content (tool calls handled separately)
    if (!textContent) {
      console.log('Skipping message with no content:', msg);
      return null;
    }

    return (
      <div
        key={msg.id}
        style={{
          display: 'flex',
          justifyContent: isUser ? 'flex-end' : 'flex-start',
          marginBottom: '0.75rem',
        }}
      >
        <Paper
          p="sm"
          style={{
            maxWidth: '80%',
            backgroundColor: isUser ? 'var(--mantine-color-blue-6)' : 'var(--mantine-color-gray-1)',
            color: isUser ? 'white' : 'inherit',
          }}
        >
          <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>
            {textContent}
          </Text>
        </Paper>
      </div>
    );
  };

  return (
    <Stack gap={0} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Group
        h={60}
        px="md"
        justify="space-between"
        style={{
          backgroundColor: 'var(--mantine-color-blue-0)',
          borderBottom: '1px solid var(--mantine-color-gray-3)',
          flexShrink: 0,
        }}
      >
        <div>
          <Text size="sm" fw={500}>
            AI Chat
          </Text>
          <Text size="xs" c="dimmed">
            Ask questions, request enhancements, or discuss the content
          </Text>
        </div>
        <ActionIcon size="sm" variant="subtle" color="gray" onClick={onClose}>
          <IconX size={16} />
        </ActionIcon>
      </Group>

      {/* Context Pills */}
      <ContextPills
        pills={
          selectedText
            ? [
                {
                  id: 'selection',
                  type: 'selection',
                  label: 'Selected Text',
                  removable: false,
                },
              ]
            : [
                {
                  id: 'document',
                  type: 'document',
                  label: 'Whole Document',
                  removable: false,
                },
              ]
        }
        onRemove={() => {}}
      />

      {/* Messages */}
      <ScrollArea ref={scrollAreaRef} style={{ flex: 1, padding: '1rem', backgroundColor: 'white' }}>
        {messages.length === 0 ? (
          <Stack align="center" justify="center" style={{ height: '100%' }}>
            <Text size="sm" c="dimmed" ta="center">
              {selectedText
                ? 'Ask questions or request enhancements for the selected text'
                : 'Start a conversation about the document'}
            </Text>
          </Stack>
        ) : (
          <div>
            {messages.map(renderMessage)}

            {/* Show pending enhancement if available */}
            {pendingEnhancement && selectedText && (
              <Paper p="md" withBorder style={{ marginTop: '1rem' }}>
                <Text size="sm" fw={500} mb="sm">
                  {pendingEnhancement.explanation}
                </Text>
                <Text size="xs" fw={500} mb="sm" c="dimmed">
                  Proposed Changes:
                </Text>
                <Box style={{ maxHeight: '400px', overflow: 'auto' }}>
                  <ReactDiffViewer
                    oldValue={selectedText}
                    newValue={pendingEnhancement.html}
                    splitView={false}
                    useDarkTheme={false}
                    hideLineNumbers={true}
                    showDiffOnly={false}
                  />
                </Box>

                {/* Accept/Reject buttons */}
                <Group mt="md" gap="xs">
                  <Button size="sm" color="green" leftSection={<IconCheck size={16} />} onClick={onApplyEnhancement}>
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    color="red"
                    leftSection={<IconX size={16} />}
                    onClick={onRejectEnhancement}
                  >
                    Reject
                  </Button>
                  <Text size="xs" c="dimmed" style={{ marginLeft: 'auto' }}>
                    Or type a new instruction below
                  </Text>
                </Group>
              </Paper>
            )}
          </div>
        )}
      </ScrollArea>

      {/* Sticky Quote showing selected text - positioned above input */}
      {selectedText && messages.length === 0 && (
        <Paper
          p="sm"
          style={{
            borderTop: '1px solid var(--mantine-color-gray-3)',
            backgroundColor: 'var(--mantine-color-gray-0)',
          }}
        >
          <Blockquote color="blue" icon={<IconQuote size={16} />} iconSize={30} style={{ margin: 0 }}>
            <Text size="sm" lineClamp={3} style={{ fontStyle: 'italic' }}>
              {selectedText.length > 100 ? `${selectedText.slice(0, 100)}...` : selectedText}
            </Text>
          </Blockquote>
        </Paper>
      )}

      {/* Input */}
      <Paper
        p="sm"
        style={{
          borderTop: '1px solid var(--mantine-color-gray-3)',
          backgroundColor: 'var(--mantine-color-gray-0)',
        }}
      >
        <form onSubmit={onSubmit}>
          <Group gap="xs" align="flex-end">
            <TextInput
              ref={inputRef}
              placeholder={selectedText ? 'Ask a question or request changes...' : 'Ask about the document...'}
              value={input}
              onChange={onInputChange}
              disabled={isLoading}
              style={{ flex: 1 }}
              size="sm"
            />

            <Button
              type="submit"
              size="sm"
              disabled={!input.trim() || isLoading}
              loading={isLoading}
              leftSection={<IconSend size={14} />}
            >
              Send
            </Button>
          </Group>

          <Text size="xs" c="dimmed" mt="xs">
            Press Enter to send
          </Text>
        </form>
      </Paper>
    </Stack>
  );
}
