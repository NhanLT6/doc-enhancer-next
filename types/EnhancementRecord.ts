import type { TiptapJSON } from './TiptapTypes';

export interface EnhancementRecord {
  id: string;
  documentId: string;
  originalContent: TiptapJSON; // Tiptap JSON
  enhancedContent: TiptapJSON; // Tiptap JSON
  instructions: string;
  createdAt: string;
}
