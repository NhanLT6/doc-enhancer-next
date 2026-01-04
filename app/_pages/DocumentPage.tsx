/**
 * DocumentPage Component
 * Main page for editing a document with AI enhancement
 * Pure presentation component - state managed by parent
 */

import { Stack } from '@mantine/core';
import { TiptapEditor } from '@/app/components/editor/TiptapEditor';
import type { Document } from '@/lib/storage';
import type { TiptapJSON } from '@/types/TiptapTypes';

interface SelectionContext {
  selectedText: string;
  parentNodeHtml: string;
  from: number;
  to: number;
}

interface DocumentPageProps {
  document: Document;
  chatOpen: boolean; // Is chat panel open?
  onBack: () => void; // Kept for backward compatibility
  onToggleChat: () => void; // Kept for backward compatibility
  onOpenChat: () => void; // Called when user clicks Chat button (with selection)
  onSelectionUpdate: (context: SelectionContext | null) => void; // Called when selection changes
  onContentUpdate?: (content: TiptapJSON) => void;
}

export function DocumentPage({
  document,
  chatOpen,
  onOpenChat,
  onSelectionUpdate,
  onContentUpdate,
}: DocumentPageProps) {
  return (
    <Stack gap={0} h="100%" style={{ position: 'relative' }}>
      <TiptapEditor
        initialContent={document.content}
        onUpdate={onContentUpdate}
        onChatClick={onOpenChat}
        onSelectionChange={onSelectionUpdate}
        showFloatingMenu={!chatOpen} // Hide floating menu when chat is open
        chatOpen={chatOpen}
      />
    </Stack>
  );
}
