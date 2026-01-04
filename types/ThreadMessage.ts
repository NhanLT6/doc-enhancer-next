export interface ThreadMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  appliedToDocument?: boolean; // If AI suggestion was applied to the document
}
