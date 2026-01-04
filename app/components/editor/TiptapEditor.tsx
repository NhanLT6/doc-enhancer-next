/**
 * TiptapEditor Component
 * Pure Tiptap editor with toolbar
 * Handles text selection and displays floating menu
 */

import { ScrollArea } from '@mantine/core';
import { RichTextEditor } from '@mantine/tiptap';
import { useEditor } from '@tiptap/react';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { getTiptapExtensions } from '@/lib/tiptap-config';
import { extractSelectionContext, hasSelection } from '@/lib/tiptap-helpers';
import type { TiptapJSON } from '@/types/TiptapTypes';
import { FloatingMenu } from './FloatingMenu';

interface SelectionContext {
  selectedText: string;
  parentNodeHtml: string;
  from: number;
  to: number;
}

interface TiptapEditorProps {
  initialContent: TiptapJSON; // Tiptap JSON
  onUpdate?: (content: TiptapJSON) => void;
  onChatClick: () => void; // Called when user clicks Chat button
  onSelectionChange: (context: SelectionContext | null) => void; // Called when selection changes
  showFloatingMenu?: boolean; // Control from parent (hide when chat is open)
  chatOpen: boolean; // Is chat panel open?
}

export function TiptapEditor({
  initialContent,
  onUpdate,
  onChatClick,
  onSelectionChange,
  showFloatingMenu = true,
  chatOpen,
}: TiptapEditorProps) {
  const [floatingMenuVisible, setFloatingMenuVisible] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const setGlobalEditor = useAppStore((state) => state.setGlobalEditor);

  const editor = useEditor({
    extensions: getTiptapExtensions(),
    content: initialContent,
    editable: true,
    immediatelyRender: false, // Fix SSR hydration mismatch in Next.js
    editorProps: {
      attributes: {
        class: 'tiptap-editor-content',
        style: `
          outline: none;
          min-height: 400px;
          padding: 1rem;
          line-height: 1.8;
        `,
      },
    },
    onUpdate: ({ editor }) => {
      onUpdate?.(editor.getJSON());
    },
  });

  // Expose editor instance to Zustand store
  useEffect(() => {
    if (editor) {
      setGlobalEditor(editor);
    }
    return () => {
      setGlobalEditor(null);
    };
  }, [editor, setGlobalEditor]);

  // Handle text selection to show/hide floating menu and update selection context
  useEffect(() => {
    if (!editor) return;

    let timeoutId: number | undefined;

    const updateSelection = () => {
      clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        const { from, to, empty } = editor.state.selection;

        // If no selection, clear context if chat is open
        if (empty || !hasSelection(editor)) {
          setFloatingMenuVisible(false);
          if (chatOpen) {
            onSelectionChange(null);
          }
          return;
        }

        // Extract full selection context
        const context = extractSelectionContext(editor);

        // Update parent with selection context if chat is open
        if (chatOpen && context) {
          onSelectionChange(context);
        }

        // Show floating menu if enabled
        if (showFloatingMenu) {
          const { view } = editor;
          const start = view.coordsAtPos(from);
          const end = view.coordsAtPos(to);

          // Calculate menu position (centered above selection)
          const menuTop = start.top - 60;
          const menuLeft = (start.left + end.right) / 2;

          setMenuPosition({ top: menuTop, left: menuLeft });
          setFloatingMenuVisible(true);
        } else {
          setFloatingMenuVisible(false);
        }
      }, 100);
    };

    editor.on('selectionUpdate', updateSelection);
    editor.on('update', updateSelection);

    return () => {
      clearTimeout(timeoutId);
      editor.off('selectionUpdate', updateSelection);
      editor.off('update', updateSelection);
    };
  }, [editor, showFloatingMenu, chatOpen, onSelectionChange]);

  if (!editor) {
    return <div>Loading editor...</div>;
  }

  return (
    <>
      <RichTextEditor
        editor={editor}
        style={{
          border: 'none',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
        styles={{
          content: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            '& .ProseMirror': {
              flex: 1,
              padding: '1rem',
            },
          },
        }}
      >
        <RichTextEditor.Toolbar sticky stickyOffset={60}>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Undo />
            <RichTextEditor.Redo />
          </RichTextEditor.ControlsGroup>

          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
            <RichTextEditor.Strikethrough />
            <RichTextEditor.Underline />
            <RichTextEditor.ColorPicker
              colors={[
                '#25262b',
                '#868e96',
                '#fa5252',
                '#e64980',
                '#be4bdb',
                '#7950f2',
                '#4c6ef5',
                '#228be6',
                '#15aabf',
                '#12b886',
                '#40c057',
                '#82c91e',
                '#fab005',
                '#fd7e14',
              ]}
            />
            <RichTextEditor.ClearFormatting />
            <RichTextEditor.Code />
            <RichTextEditor.Highlight />
          </RichTextEditor.ControlsGroup>

          <RichTextEditor.ControlsGroup>
            <RichTextEditor.H1 />
            <RichTextEditor.H2 />
            <RichTextEditor.H3 />
          </RichTextEditor.ControlsGroup>

          <RichTextEditor.ControlsGroup>
            <RichTextEditor.BulletList />
            <RichTextEditor.OrderedList />
          </RichTextEditor.ControlsGroup>

          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Blockquote />
            <RichTextEditor.Hr />
            <RichTextEditor.CodeBlock />
          </RichTextEditor.ControlsGroup>

          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Link />
            <RichTextEditor.Unlink />
          </RichTextEditor.ControlsGroup>

          <RichTextEditor.ControlsGroup>
            <RichTextEditor.AlignLeft />
            <RichTextEditor.AlignCenter />
            <RichTextEditor.AlignJustify />
            <RichTextEditor.AlignRight />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>

        <ScrollArea h="calc(100vh - 60px - 56px)" type="auto">
          <RichTextEditor.Content
            style={{
              minHeight: '400px',
              backgroundColor: 'white',
            }}
          />
        </ScrollArea>
      </RichTextEditor>

      {/* Floating Menu for Chat */}
      {floatingMenuVisible && <FloatingMenu position={menuPosition} onChatClick={onChatClick} />}
    </>
  );
}

// Export the editor instance for parent access
export { useEditor };
