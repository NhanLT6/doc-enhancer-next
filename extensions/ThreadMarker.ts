/**
 * ThreadMarker - Custom Tiptap Mark Extension
 * Marks text selections for thread discussions
 *
 * Features:
 * - Persistent marks that survive document edits
 * - No overlapping marks (excludes: 'threadMarker')
 * - Status-based styling (active, resolved, archived)
 * - Thread ID tracking for linking to discussion data
 */

import { Mark, mergeAttributes } from '@tiptap/react';

export interface ThreadMarkerOptions {
  HTMLAttributes: Record<string, any>;
}

declare module '@tiptap/react' {
  interface Commands<ReturnType> {
    threadMarker: {
      /**
       * Set a thread marker on the current selection
       * @param threadId - Unique thread identifier
       * @param status - Thread status (active, resolved, archived)
       */
      setThreadMarker: (threadId: string, status: string) => ReturnType;

      /**
       * Remove thread marker from current selection
       */
      unsetThreadMarker: () => ReturnType;

      /**
       * Update the status of a specific thread marker
       * @param threadId - Thread ID to update
       * @param status - New status
       */
      updateThreadMarkerStatus: (threadId: string, status: string) => ReturnType;
    };
  }
}

export const ThreadMarker = Mark.create<ThreadMarkerOptions>({
  name: 'threadMarker',

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      threadId: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute('data-thread-id'),
        renderHTML: (attributes: Record<string, any>) => {
          if (!attributes.threadId) return {};
          return { 'data-thread-id': attributes.threadId };
        },
      },
      status: {
        default: 'active',
        parseHTML: (element: HTMLElement) => element.getAttribute('data-status'),
        renderHTML: (attributes: Record<string, any>) => {
          return { 'data-status': attributes.status };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'mark[data-thread-id]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }: { HTMLAttributes: Record<string, any> }) {
    return [
      'mark',
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        class: `thread-marker thread-marker-${HTMLAttributes.status}`,
      }),
      0,
    ];
  },

  // Prevent overlapping thread markers
  excludes: 'threadMarker',

  // Don't extend mark when typing at edges
  inclusive: false,

  addCommands() {
    return {
      setThreadMarker:
        (threadId: string, status: string) =>
        ({ commands }: any) => {
          return commands.setMark(this.name, { threadId, status });
        },

      unsetThreadMarker:
        () =>
        ({ commands }: any) => {
          return commands.unsetMark(this.name);
        },

      updateThreadMarkerStatus:
        (threadId: string, status: string) =>
        ({ tr, state, dispatch }: any) => {
          if (!dispatch) return false;

          let found = false;

          // Find and update the thread marker
          state.doc.descendants((node: any, pos: number) => {
            if (found) return false;

            const mark = node.marks.find((m: any) => m.type.name === 'threadMarker' && m.attrs.threadId === threadId);

            if (mark) {
              const from = pos;
              const to = pos + node.nodeSize;

              // Remove old mark and add updated one
              tr.removeMark(from, to, state.schema.marks.threadMarker);
              tr.addMark(from, to, state.schema.marks.threadMarker.create({ threadId, status }));

              found = true;
              return false;
            }
          });

          if (found && dispatch) {
            dispatch(tr);
          }

          return found;
        },
    };
  },
});
