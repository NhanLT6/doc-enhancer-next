/**
 * Helper functions for working with Tiptap editor
 */

import type { Editor } from '@tiptap/react';
import type { TiptapJSON } from '@/types/TiptapTypes';
import { tiptapJsonToHtml } from './content-converters';

/**
 * Extract selection context from Tiptap editor
 * Returns the parent node HTML with <target> tags around selection
 */
export function extractSelectionContext(editor: Editor): {
  selectedText: string;
  parentNodeHtml: string;
  from: number;
  to: number;
} | null {
  const { from, to, empty } = editor.state.selection;

  if (empty) {
    return null;
  }

  // Get selected text
  const selectedText = editor.state.doc.textBetween(from, to);

  // Get the resolved position to find parent node
  const resolvedFrom = editor.state.selection.$from;
  const parentNode = resolvedFrom.parent;

  // Serialize parent node to HTML (without using editor.getHTML which gets full doc)
  const tempDoc = {
    type: 'doc' as const,
    content: [parentNode.toJSON()],
  };
  const parentNodeHtml = tiptapJsonToHtml(tempDoc as TiptapJSON);

  // Inject <target> tags around the selected text in HTML
  // This is a simplified approach that works for plain text selections
  // For complex HTML selections, we'd need more sophisticated logic
  const htmlWithTarget = parentNodeHtml.replace(selectedText, `<target>${selectedText}</target>`);

  return {
    selectedText,
    parentNodeHtml: htmlWithTarget,
    from,
    to,
  };
}

/**
 * Replace content in editor at specific range with HTML
 */
export function replaceContentAt(editor: Editor, from: number, to: number, newHtml: string): boolean {
  try {
    editor.chain().focus().deleteRange({ from, to }).insertContentAt(from, newHtml).run();
    return true;
  } catch (error) {
    console.error('Failed to replace content:', error);
    return false;
  }
}

/**
 * Get full document HTML from editor
 */
export function getDocumentHtml(editor: Editor): string {
  return editor.getHTML();
}

/**
 * Check if editor has selection
 */
export function hasSelection(editor: Editor): boolean {
  return !editor.state.selection.empty;
}

/**
 * Apply a visual highlight to the current selection
 * This persists the selection visually even when focus moves away
 * Uses a light blue color to indicate "active selection"
 */
export function applyActiveSelectionHighlight(editor: Editor, from: number, to: number): void {
  editor
    .chain()
    .setTextSelection({ from, to })
    .setHighlight({ color: '#E3F2FD' }) // Light blue to indicate active selection
    .run();
}

/**
 * Remove all active selection highlights from the document
 * This should be called when:
 * - Chat panel closes
 * - Enhancement is applied
 * - User navigates away
 */
export function removeActiveSelectionHighlight(editor: Editor): void {
  const { doc } = editor.state;
  const highlights: { from: number; to: number }[] = [];

  // Find all nodes with the active selection highlight color
  doc.descendants((node, pos) => {
    if (node.marks) {
      const highlightMark = node.marks.find((mark) => mark.type.name === 'highlight' && mark.attrs.color === '#E3F2FD');
      if (highlightMark) {
        highlights.push({ from: pos, to: pos + node.nodeSize });
      }
    }
  });

  // Remove all active selection highlights
  if (highlights.length > 0) {
    const chain = editor.chain();
    for (const { from, to } of highlights) {
      chain.setTextSelection({ from, to }).unsetHighlight();
    }
    chain.run();
  }
}
