import type { DocumentMetadata } from './DocumentMetadata';
import type { Thread } from './Thread';
import type { TiptapJSON } from './TiptapTypes';

export interface Document {
  id: string;
  name: string;
  confluenceUrl: string;
  content: TiptapJSON; // Tiptap JSON format - stores rich content with embedded images
  metadata?: DocumentMetadata; // AI-generated metadata for context-aware enhancements
  threads?: Record<string, Thread>; // Thread discussions attached to this document
  createdAt: string;
  updatedAt: string;
}
