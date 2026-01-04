/**
 * Document Editing Page
 * Handles document editing with AI-powered enhancements
 */

'use client';

import { useChat } from '@ai-sdk/react';
import { AppShell } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconMessageCircle } from '@tabler/icons-react';
import { DefaultChatTransport } from 'ai';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DocumentPage as DocumentPageComponent } from '@/app/_pages/DocumentPage';
import { ChatPanel } from '@/app/components/enhancement/ChatPanel';
import { useHeaderStore } from '@/lib/header-store';
import { storage } from '@/lib/storage';
import type { SelectionContext } from '@/lib/store';
import { useAppStore } from '@/lib/store';
import {
  applyActiveSelectionHighlight,
  extractSelectionContext,
  removeActiveSelectionHighlight,
} from '@/lib/tiptap-helpers';

export default function DocumentPage() {
  const router = useRouter();
  const params = useParams();
  const documentId = params.id as string;

  // Zustand stores
  const setHeader = useHeaderStore((state) => state.setHeader);
  const {
    selectedDocument,
    setSelectedDocument,
    globalEditor,
    chatPanelOpened,
    setChatPanelOpened,
    toggleChatPanel,
    selectionContext,
    setSelectionContext,
    pendingEnhancement,
    setPendingEnhancement,
    resetDocumentState,
  } = useAppStore();

  // Local state for chat input
  const [input, setInput] = useState('');

  // Load document on mount
  useEffect(() => {
    const loadDocument = () => {
      const doc = storage.getDocument(documentId);
      if (doc) {
        setSelectedDocument(doc);
      } else {
        notifications.show({
          title: 'Document Not Found',
          message: 'The requested document could not be found',
          color: 'red',
        });
        router.push('/');
      }
    };

    loadDocument();

    // Cleanup on unmount
    return () => {
      if (globalEditor) {
        removeActiveSelectionHighlight(globalEditor);
      }
      resetDocumentState();
    };
  }, [documentId, setSelectedDocument, globalEditor, resetDocumentState, router]);

  // Configure header when document loads
  useEffect(() => {
    if (selectedDocument) {
      setHeader({
        title: selectedDocument.name,
        showBackButton: true,
        onBack: () => {
          // Remove active selection highlight before navigating away
          if (globalEditor) {
            removeActiveSelectionHighlight(globalEditor);
          }
          resetDocumentState();
          router.push('/');
        },
        actions: [
          {
            icon: <IconMessageCircle size={20} />,
            label: 'Toggle AI Chat',
            onClick: toggleChatPanel,
          },
        ],
      });
    }
  }, [selectedDocument, setHeader, router, toggleChatPanel, globalEditor, resetDocumentState]);

  // useChat hook for AI interactions
  const { messages, status, sendMessage } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/ai-chat',
      // Use a function to evaluate body dynamically on each request
      body: () => ({
        fullDocumentHtml: globalEditor?.getHTML() || '',
        targetBlockHtml: selectionContext?.parentNodeHtml || globalEditor?.getHTML() || '',
        documentName: selectedDocument?.name,
        metadata: selectedDocument?.metadata,
        selectedText: selectionContext?.selectedText,
      }),
    }),
    onToolCall: ({ toolCall }: { toolCall: { toolName: string; input: unknown } }) => {
      console.log('Tool call received:', toolCall);
      // Handle update_document tool call
      if (toolCall.toolName === 'update_document') {
        const args = toolCall.input as { updated_html: string; explanation: string };
        setPendingEnhancement({
          html: args.updated_html,
          explanation: args.explanation,
        });
      }
    },
    onFinish: (message) => {
      console.log('Message finished:', message);
    },
    onError: (error) => {
      console.error('Chat error:', error);
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to send message',
        color: 'red',
      });
    },
  });

  const isLoading = status === 'submitted' || status === 'streaming';

  const handleOpenChatWithSelection = () => {
    if (!globalEditor) return;

    const context = extractSelectionContext(globalEditor);
    if (!context) {
      notifications.show({
        title: 'No Selection',
        message: 'Please select some text first',
        color: 'yellow',
      });
      return;
    }

    // Apply visual highlight to persist selection when focus moves to chat
    applyActiveSelectionHighlight(globalEditor, context.from, context.to);

    setSelectionContext(context);
    setChatPanelOpened(true);
  };

  const handleSelectionUpdate = (context: SelectionContext | null) => {
    if (chatPanelOpened) {
      setSelectionContext(context);
    }
  };

  const handleApplyEnhancement = () => {
    if (!globalEditor || !selectionContext || !pendingEnhancement) return;

    try {
      // Remove active selection highlight before applying changes
      removeActiveSelectionHighlight(globalEditor);

      const { from, to } = selectionContext;
      globalEditor.chain().focus().deleteRange({ from, to }).insertContentAt(from, pendingEnhancement.html).run();

      notifications.show({
        title: 'Enhancement Applied',
        message: 'The changes have been applied to your document',
        color: 'green',
      });

      setPendingEnhancement(null);
    } catch (error) {
      console.error('Failed to apply enhancement:', error);
      notifications.show({
        title: 'Error',
        message: 'Failed to apply enhancement',
        color: 'red',
      });
    }
  };

  const handleRejectEnhancement = () => {
    setPendingEnhancement(null);
    notifications.show({
      message: 'Changes discarded',
      color: 'gray',
    });
  };

  const handleCloseChat = () => {
    // Remove active selection highlight when closing chat
    if (globalEditor) {
      removeActiveSelectionHighlight(globalEditor);
    }

    setChatPanelOpened(false);
    setSelectionContext(null);
    setPendingEnhancement(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log('Submit called, input:', input, 'globalEditor:', !!globalEditor);

    if (!input.trim() || !globalEditor) {
      console.warn('Submit blocked: input empty or no editor');
      return;
    }

    const userMessage = input;
    setInput(''); // Clear input immediately for better UX

    console.log('Sending message:', userMessage);
    console.log('Context:', {
      hasEditor: !!globalEditor,
      hasSelection: !!selectionContext,
      documentName: selectedDocument?.name,
    });

    try {
      await sendMessage({
        text: userMessage,
      });
      console.log('Message sent successfully');
    } catch (error) {
      console.error('Failed to send message:', error);
      notifications.show({
        title: 'Error',
        message: 'Failed to send message. Please try again.',
        color: 'red',
      });
      setInput(userMessage); // Restore input on error
    }
  };

  if (!selectedDocument) {
    return null; // Loading state, document will be loaded in useEffect
  }

  return (
    <AppShell
      padding={0}
      aside={{
        width: 600,
        breakpoint: 'md',
        collapsed: { mobile: !chatPanelOpened, desktop: !chatPanelOpened },
      }}
    >
      <AppShell.Main style={{ height: 'calc(100vh - 70px)' }}>
        <DocumentPageComponent
          document={selectedDocument}
          chatOpen={chatPanelOpened}
          onBack={() => {}} // Handled by unified header
          onToggleChat={toggleChatPanel}
          onOpenChat={handleOpenChatWithSelection}
          onSelectionUpdate={handleSelectionUpdate}
        />
      </AppShell.Main>

      <AppShell.Aside p={0}>
        <ChatPanel
          selectedText={selectionContext?.selectedText || null}
          messages={messages}
          input={input}
          isLoading={isLoading}
          pendingEnhancement={pendingEnhancement}
          onInputChange={handleInputChange}
          onSubmit={handleSubmit}
          onApplyEnhancement={handleApplyEnhancement}
          onRejectEnhancement={handleRejectEnhancement}
          onClose={handleCloseChat}
        />
      </AppShell.Aside>
    </AppShell>
  );
}
