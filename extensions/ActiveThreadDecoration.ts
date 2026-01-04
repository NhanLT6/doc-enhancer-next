/**
 * Active Thread Decoration Plugin
 * Highlights the currently active thread with a blue glow
 */

import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { type Editor, Extension } from '@tiptap/react';

export interface ActiveThreadDecorationOptions {
  activeThreadId: string | null;
}

export const ActiveThreadDecorationKey = new PluginKey('activeThreadDecoration');

export const ActiveThreadDecoration = Extension.create<ActiveThreadDecorationOptions>({
  name: 'activeThreadDecoration',

  addOptions() {
    return {
      activeThreadId: null,
    };
  },

  addProseMirrorPlugins() {
    const { activeThreadId } = this.options;

    return [
      new Plugin({
        key: ActiveThreadDecorationKey,
        state: {
          init() {
            return DecorationSet.empty;
          },
          apply(tr, set) {
            // Map decorations through document changes
            set = set.map(tr.mapping, tr.doc);

            // Get active thread ID from transaction meta or options
            const newActiveThreadId = tr.getMeta(ActiveThreadDecorationKey) ?? activeThreadId;

            if (!newActiveThreadId) {
              return DecorationSet.empty;
            }

            // Find all thread markers and highlight the active one
            const decorations: Decoration[] = [];

            tr.doc.descendants((node, pos) => {
              // Check if node has thread marker mark
              const threadMarkerMark = node.marks.find((mark) => mark.type.name === 'threadMarker');

              if (threadMarkerMark) {
                const markThreadId = threadMarkerMark.attrs.threadId;

                // Only highlight if this is the active thread
                if (markThreadId === newActiveThreadId) {
                  decorations.push(
                    Decoration.inline(pos, pos + node.nodeSize, {
                      class: 'active-thread-highlight',
                      style:
                        'background-color: rgba(59, 130, 246, 0.2); box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.3); border-radius: 3px;',
                    })
                  );
                }
              }
            });

            return DecorationSet.create(tr.doc, decorations);
          },
        },
        props: {
          decorations(state) {
            return this.getState(state);
          },
        },
      }),
    ];
  },
});

/**
 * Update the active thread ID in the editor
 * Call this when a thread is opened or closed
 */
export function updateActiveThreadDecoration(editor: Editor, activeThreadId: string | null) {
  if (!editor) return;

  const tr = editor.state.tr;
  tr.setMeta(ActiveThreadDecorationKey, activeThreadId);
  editor.view.dispatch(tr);
}
