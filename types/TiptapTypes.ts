/**
 * Type definitions for Tiptap JSON content
 * Tiptap uses a JSON-based document structure similar to ProseMirror
 */

/**
 * Tiptap JSON Node - represents any node in the document tree
 * Can be a paragraph, heading, image, table, etc.
 */
export interface TiptapNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  marks?: TiptapMark[];
  text?: string;
}

/**
 * Tiptap Mark - represents inline formatting like bold, italic, highlight
 */
export interface TiptapMark {
  type: string;
  attrs?: Record<string, unknown>;
}

/**
 * Tiptap JSON Document - the root document structure
 */
export interface TiptapJSON {
  type: 'doc';
  content?: TiptapNode[];
}

/**
 * Type guard to check if a value is a valid Tiptap JSON document
 */
export function isTiptapJSON(value: unknown): value is TiptapJSON {
  return typeof value === 'object' && value !== null && 'type' in value && (value as { type: string }).type === 'doc';
}
