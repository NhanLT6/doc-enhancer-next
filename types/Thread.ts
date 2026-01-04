import type { ThreadMessage } from './ThreadMessage';

export interface Thread {
  id: string; // Format: 'thread-{timestamp}-{random}'
  selectedText: string; // Original text that was marked
  status: 'active' | 'resolved' | 'archived';
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
  messages: ThreadMessage[];
  summary?: string; // Optional AI-generated summary for quick reference
}
