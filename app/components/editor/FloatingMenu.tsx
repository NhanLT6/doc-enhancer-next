/**
 * FloatingMenu Component
 * Floating menu that appears on text selection
 * Shows Chat button to open AI chat with selection
 */

import { Button } from '@mantine/core';
import { IconMessageCircle } from '@tabler/icons-react';

interface FloatingMenuProps {
  position: { top: number; left: number };
  onChatClick: () => void;
}

export function FloatingMenu({ position, onChatClick }: FloatingMenuProps) {
  return (
    <div
      style={{
        position: 'fixed',
        top: position.top,
        left: position.left,
        transform: 'translateX(-50%)',
        zIndex: 1000,
        pointerEvents: 'auto',
      }}
    >
      <Button
        size="xs"
        variant="filled"
        color="blue"
        leftSection={<IconMessageCircle size={14} />}
        onClick={onChatClick}
        style={{
          boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
        }}
      >
        Chat
      </Button>
    </div>
  );
}
