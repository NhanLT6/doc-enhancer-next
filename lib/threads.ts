/**
 * Thread Data Types and Utilities
 * Manages discussion threads attached to text selections
 */

import type { Thread, ThreadMessage } from '../types';

export type { Thread, ThreadMessage } from '../types';

/**
 * Generate a unique thread ID
 */
export function generateThreadId(): string {
  return `thread-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a new thread message
 */
export function createThreadMessage(
  role: 'user' | 'assistant',
  content: string,
  appliedToDocument?: boolean
): ThreadMessage {
  return {
    id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    role,
    content,
    timestamp: new Date().toISOString(),
    appliedToDocument,
  };
}

/**
 * Create a new thread
 */
export function createThread(threadId: string, selectedText: string, status: Thread['status'] = 'active'): Thread {
  return {
    id: threadId,
    selectedText,
    status,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: [],
  };
}

/**
 * Update thread with new message
 */
export function addMessageToThread(thread: Thread, message: ThreadMessage): Thread {
  return {
    ...thread,
    messages: [...thread.messages, message],
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Update thread status
 */
export function updateThreadStatus(thread: Thread, status: Thread['status']): Thread {
  return {
    ...thread,
    status,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Sort threads by update time (most recent first)
 */
export function sortThreadsByUpdate(threads: Thread[]): Thread[] {
  return [...threads].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

/**
 * Filter threads by status
 */
export function filterThreadsByStatus(threads: Thread[], status: Thread['status']): Thread[] {
  return threads.filter((t) => t.status === status);
}

/**
 * Get thread statistics
 */
export function getThreadStats(threads: Thread[]): {
  total: number;
  active: number;
  resolved: number;
  archived: number;
  averageMessages: number;
} {
  const total = threads.length;
  const active = threads.filter((t) => t.status === 'active').length;
  const resolved = threads.filter((t) => t.status === 'resolved').length;
  const archived = threads.filter((t) => t.status === 'archived').length;
  const totalMessages = threads.reduce((sum, t) => sum + t.messages.length, 0);
  const averageMessages = total > 0 ? totalMessages / total : 0;

  return {
    total,
    active,
    resolved,
    archived,
    averageMessages,
  };
}
