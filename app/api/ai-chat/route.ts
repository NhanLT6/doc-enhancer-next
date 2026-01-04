/**
 * Next.js Route Handler: AI Chat with Document Update Tool
 * Endpoint: POST /api/ai-chat
 *
 * Refactored to work with @ai-sdk/react's useChat() hook
 * Uses toDataStreamResponse() for Next.js Route Handlers
 */

import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { streamText, tool } from 'ai';
import { z } from 'zod';

// ========== Request/Response Schemas ==========

const documentMetadataSchema = z.object({
  summary: z.string(),
  styleGuide: z.object({
    tone: z.string(),
    vocabulary: z.array(z.string()),
    perspective: z.string(),
    technicalLevel: z.string(),
    commonPatterns: z.array(z.string()),
  }),
  keyTerms: z.array(z.string()),
  documentType: z.string(),
});

// Message format from useChat() hook
const uiMessageSchema = z.object({
  id: z.string(),
  role: z.enum(['user', 'assistant', 'system']),
  parts: z
    .array(
      z.object({
        type: z.string(),
        text: z.string().optional(),
      })
    )
    .optional(),
  content: z.string().optional(), // Fallback for simple messages
});

const requestSchema = z.object({
  messages: z.array(uiMessageSchema), // Conversation from useChat()
  fullDocumentHtml: z.string().default(''), // Allow empty when no document loaded
  targetBlockHtml: z.string().default(''), // Allow empty when no selection
  documentName: z.string().optional(),
  metadata: documentMetadataSchema.optional(),
  selectedText: z.string().optional(), // Current selection context
});

// ========== System Prompt ==========

const SYSTEM_PROMPT = `You are a professional technical writing assistant helping users improve their documents.

You can either:
1. **Chat** - Answer questions, provide suggestions, discuss the content
2. **Update Document** - Call the update_document tool when user wants actual changes applied

When to use update_document tool:
- User explicitly asks to change, improve, rewrite, fix, or enhance text
- User wants grammar/spelling corrections applied
- User requests formatting or style changes
- User says "make it...", "change to...", "fix this..."

When to just chat:
- User asks questions about the content
- User wants explanations or suggestions
- User is exploring options
- User wants feedback without applying changes

Guidelines for document updates:
- Maintain consistency with the document's tone and style
- Preserve HTML structure (tables, lists, formatting tags)
- Keep the original meaning while improving clarity
- Match the document's technical level and terminology`;

// ========== Helper Functions ==========

type DocumentMetadata = z.infer<typeof documentMetadataSchema>;
type UIMessage = z.infer<typeof uiMessageSchema>;

/**
 * Convert UI messages to model messages for AI processing
 * Extracts text content from the parts array
 */
function convertUIMessagesToModelMessages(uiMessages: UIMessage[]): Array<{ role: string; content: string }> {
  return uiMessages.map((msg) => {
    let content = '';

    // Extract text from parts array
    if (msg.parts && msg.parts.length > 0) {
      content = msg.parts
        .filter((part) => part.type === 'text' && part.text)
        .map((part) => part.text)
        .join('\n');
    }

    // Fallback to content field
    if (!content && msg.content) {
      content = msg.content;
    }

    return {
      role: msg.role,
      content: content || '',
    };
  });
}

/**
 * Build context information to prepend to the first user message
 */
function buildContextInfo(
  targetBlockHtml: string,
  selectedText: string | undefined,
  metadata?: DocumentMetadata
): string {
  const parts: string[] = [];

  // Add document metadata if exists
  if (metadata) {
    parts.push(`**Document Style Guide**:`);
    parts.push(`- Type: ${metadata.documentType}`);
    parts.push(`- Tone: ${metadata.styleGuide.tone}`);
    parts.push(`- Perspective: ${metadata.styleGuide.perspective}`);
    parts.push(`- Technical Level: ${metadata.styleGuide.technicalLevel}`);
    if (metadata.keyTerms.length > 0) {
      parts.push(`- Key Terms: ${metadata.keyTerms.slice(0, 10).join(', ')}`);
    }
    parts.push('');
  }

  // Add selected text context
  if (selectedText) {
    parts.push(`**Selected Text**:`);
    parts.push(selectedText);
    parts.push('');
  }

  parts.push(`**Context Block** (HTML):`);
  parts.push(targetBlockHtml);
  parts.push('');

  return parts.join('\n');
}

// ========== Route Handler ==========

export async function POST(req: Request) {
  try {
    // Parse request body
    const body = await req.json();

    // Validate request body
    const validation = requestSchema.safeParse(body);
    if (!validation.success) {
      return Response.json(
        {
          error: 'Invalid request',
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const { messages, fullDocumentHtml, targetBlockHtml, documentName, metadata, selectedText } = validation.data;

    console.log(`AI Chat for: ${documentName || 'Untitled'} (${messages.length} messages)`);

    // Prepare system message with full document context
    const systemMessage = `${SYSTEM_PROMPT}

**Full Document Context** (for reference):
${fullDocumentHtml}

${documentName ? `Document: "${documentName}"` : ''}`;

    // Convert UI messages to model messages
    const modelMessages = convertUIMessagesToModelMessages(messages);

    // Prepend context info to the first user message (if exists)
    if (modelMessages.length > 0 && modelMessages[0].role === 'user') {
      const contextInfo = buildContextInfo(targetBlockHtml, selectedText, metadata);
      modelMessages[0].content = `${contextInfo}\n${modelMessages[0].content}`;
    }

    const google = createGoogleGenerativeAI({
      apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    });

    // Stream AI response with tool support
    const result = streamText({
      model: google('gemini-2.5-flash'),
      system: systemMessage,
      messages: modelMessages as any, // Type cast needed for UI message conversion
      tools: {
        update_document: tool({
          description:
            'Update the selected text in the document with improved content. Use this when the user wants to apply changes to the document.',
          inputSchema: z.object({
            updated_html: z.string().describe('The updated HTML content with all tags preserved'),
            explanation: z.string().describe('Brief explanation of what was changed and why'),
          }),
        }),
      },
      temperature: 0.3,
    });

    // Return data stream response for useChat hook compatibility
    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error('Failed to process chat:', error);
    return Response.json(
      {
        error: 'Failed to process chat',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
