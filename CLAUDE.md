# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> **⚠️ CRITICAL: ALWAYS UPDATE THIS FILE**
>
> When implementing new features, refactoring code, or changing the project structure:
> 1. **Update this CLAUDE.md file** to reflect the changes
> 2. Document new components, API endpoints, utilities, or architectural patterns
> 3. Update the Project Structure section if files are moved or created
> 4. Add implementation notes for complex features
> 5. Keep this file as the source of truth for understanding the project architecture
>
> This ensures future Claude Code sessions can understand the project quickly without reading every file.

## Project Overview

**Doc Enhancer** is an AI-powered documentation enhancement tool built with Next.js 15. It allows users to upload documents (from Confluence, PDFs, or local files), select text, and use AI to improve, clarify, or modify content with custom prompts. The app uses AI-powered metadata extraction to maintain consistency with the document's original style and tone.

This Next.js 15 application uses the App Router architecture, built with Mantine UI component library v8 and TypeScript. The project uses Yarn 4.12.0 as its package manager.

### Migration History

**Source**: E:\repos\doc-enhancer (React + Vite)
**Target**: E:\repos\doc-enhancer-next (Next.js 15)
**Status**: ✅ Migration Complete (2026-01-03)
**Architecture**: Next.js App Router with Zustand state management (updated 2026-01-04)

**Recent Updates**:
- ✅ 2026-01-04: Implemented Unified Header Architecture
  - **Single AppShell Layout**: Unified header system using Mantine's AppShell pattern
  - **Header Store** (`lib/header-store.ts`): Zustand store for dynamic header configuration
  - **AppHeader Component**: Single header component that renders for entire app
  - **Page-Based Configuration**: Each page configures header via `setHeader()` hook
  - **Theme Aware**: Header properly respects light/dark theme (fixed theme inconsistency)
  - **Benefits**: No code duplication, consistent theming, proper Mantine + Next.js pattern
- ✅ 2026-01-04: Added Dark Theme Support
  - **Theme Toggle**: Added sun/moon icon toggle in unified header
  - **Color Scheme**: Supports light, dark, and auto (follows system preference)
  - **Persistence**: Theme preference saved to localStorage automatically
  - **Components**: ThemeToggle component in unified AppHeader
- ✅ 2026-01-04: Added Navigation Progress Indicator
  - **Package**: `@mantine/nprogress` for browser-like loading bar
  - **RouterTransition**: Component that shows loading progress during page navigation
  - **User Experience**: Visual feedback when navigating between pages
- ✅ 2026-01-04: Migrated to Next.js routing with Zustand state management
  - **Architecture**: Changed from single-page app to Next.js App Router
  - **Routing**: Created separate pages for Dashboard (`/`), Document editing (`/document/[id]`), and Settings (`/settings`)
  - **State Management**: Migrated from useState in App.tsx to Zustand store (`lib/store.ts`)
  - **Global State**: Editor instance, document selection, chat state, and selection context now in Zustand
  - **Navigation**: Using Next.js `useRouter` for client-side navigation
  - **Removed**: `app/components/App.tsx` (logic distributed to page files)
- ✅ 2026-01-03/04: Upgraded to AI SDK 6.0.x (from 5.0.x)
  - Updated `@ai-sdk/react` to v3.0.x
  - Updated `ai` package to v6.0.x
  - Updated `@ai-sdk/google` to v3.0.x
  - Changed API: `append()` → `sendMessage()`, added `DefaultChatTransport`
  - Updated message type: `content` → `parts` array with `UIMessage` type
  - **Fixed**: Changed `body` from object to function `() => ({...})` for dynamic evaluation
  - **Fixed**: Made `fullDocumentHtml` and `targetBlockHtml` optional in API schema
  - **Feature**: Added persistent visual selection highlight (light blue) when chat panel opens
    - Selection stays visible even when focus moves to chat input
    - Automatically removed when chat closes, enhancement is applied, or user navigates away
  - **Code Quality**: Replaced all `any` types with proper TypeScript types
    - Created `TiptapJSON` and `TiptapNode` types for Tiptap content
    - All functions now use proper types: `Editor`, `React.ReactNode`, `TiptapJSON`
    - Added coding style guidelines to enforce type safety

## Development Commands

**Start development server:**
```bash
yarn dev
```

**Build for production:**
```bash
yarn build
```

**Start production server:**
```bash
yarn start
```

**Linting & Formatting:**
```bash
yarn lint            # Next.js ESLint check
yarn lint:biome      # Biome lint check
yarn lint:biome:fix  # Biome lint with auto-fix
yarn format          # Format code with Biome
yarn format:check    # Check formatting without changing files
yarn check           # Run both Biome and ESLint
```

## Code Style Guidelines

This project follows strict TypeScript practices to ensure code quality and maintainability.

### 1. Avoid `any` Type

**Rule**: Never use `any` type. Always use proper TypeScript types.

**Bad:**
```typescript
function processData(data: any) {  // ❌ Don't use any
  return data.value;
}

const editor: any = useEditor();  // ❌ Don't use any
```

**Good:**
```typescript
import type { TiptapJSON } from '@/types/TiptapTypes';
import type { Editor } from '@tiptap/react';

function processData(data: TiptapJSON) {  // ✅ Use specific types
  return data.content;
}

const editor: Editor | null = useEditor();  // ✅ Use Editor type
```

**Common Types to Use:**
- `TiptapJSON` - For Tiptap document content
- `TiptapNode` - For individual Tiptap nodes
- `Editor` - For Tiptap editor instances (from `@tiptap/react`)
- `React.ReactNode` - For React children
- `unknown` - When the type is truly unknown (better than `any`)
- Type guards - Use type predicates for filtering: `(item): item is SpecificType => ...`

### 2. Blank Lines Between Components

**Rule**: Always add a blank line between JSX component usages for better readability.

**Bad:**
```typescript
<ActionIcon onClick={handler}>
  <IconSparkles size={28} />
</ActionIcon>
<div>  {/* ❌ No blank line */}
  <Text>Content</Text>
</div>
```

**Good:**
```typescript
<ActionIcon onClick={handler}>
  <IconSparkles size={28} />
</ActionIcon>

<div>  {/* ✅ Blank line improves readability */}
  <Text>Content</Text>
</div>
```

This applies to:
- Sibling components at the same level
- Components returned in render methods
- Components in array maps (optional but preferred)

**Exception**: Tightly coupled components (like Stack/Group children) can be grouped without blank lines if it improves readability.

## Project Structure

```
doc-enhancer-next/
├── app/
│   ├── api/                           # Next.js API Route Handlers
│   │   ├── ai-chat/route.ts          # AI chat with streaming and tool calling
│   │   ├── analyze-document/route.ts  # Document metadata extraction
│   │   ├── confluence-fetch/route.ts  # Confluence content fetching
│   │   └── pdf-to-html/route.ts      # PDF conversion with image extraction
│   │
│   ├── document/                      # Document editing pages
│   │   └── [id]/
│   │       └── page.tsx              # Document editor page (dynamic route)
│   │
│   ├── settings/                      # Settings pages
│   │   └── page.tsx                  # Settings page
│   │
│   ├── components/                    # All client components
│   │   ├── AppHeader.tsx             # Unified app header (reads from header store)
│   │   ├── AppLayout.tsx             # AppShell wrapper for entire app
│   │   ├── RouterTransition.tsx      # Navigation progress bar
│   │   ├── ThemeToggle.tsx           # Dark/light mode toggle
│   │   ├── ContextPills.tsx          # Selection context indicators
│   │   ├── dashboard/
│   │   │   ├── AddDocumentModal.tsx  # Document upload modal
│   │   │   └── DocumentCard.tsx      # Document list item
│   │   ├── editor/
│   │   │   ├── FloatingMenu.tsx      # Text selection floating menu
│   │   │   └── TiptapEditor.tsx      # Main rich text editor
│   │   ├── enhancement/
│   │   │   ├── ChatPanel.tsx         # AI chat interface (sidebar)
│   │   │   └── EnhancementSidePanel.tsx  # Legacy panel
│   │   └── threads/
│   │       └── ThreadList.tsx        # Thread discussion list
│   │
│   ├── _pages/                        # Page-level components (NOT Next.js pages)
│   │   ├── Dashboard.tsx             # Document list component
│   │   ├── DocumentPage.tsx          # Document editor component
│   │   └── Settings.tsx              # Settings component
│   │
│   ├── globals.css                    # Global styles
│   ├── layout.tsx                     # Root layout with Mantine providers
│   └── page.tsx                       # Home page (Dashboard)
│
├── lib/                               # Utility functions
│   ├── api-client.ts                 # API request helpers
│   ├── content-converters.ts         # HTML/Markdown/Tiptap conversions
│   ├── header-store.ts               # Zustand store for unified header state
│   ├── mockData.ts                   # Mock data for development
│   ├── settings.ts                   # Settings management
│   ├── storage.ts                    # localStorage wrapper
│   ├── store.ts                      # Zustand global state store (app state)
│   ├── threads.ts                    # Thread management
│   ├── tiptap-config.ts              # Tiptap extensions configuration
│   └── tiptap-helpers.ts             # Tiptap utility functions
│
├── types/                             # TypeScript type definitions
│   ├── ConfluenceSettings.ts
│   ├── Document.ts
│   ├── DocumentImage.ts
│   ├── DocumentMetadata.ts
│   ├── EnhancementRecord.ts
│   ├── Thread.ts
│   ├── ThreadMessage.ts
│   ├── TiptapTypes.ts                # Tiptap JSON type definitions
│   └── index.ts                      # Type exports
│
├── extensions/                        # Custom Tiptap extensions
│   ├── ActiveThreadDecoration.ts     # Thread highlighting
│   └── ThreadMarker.ts               # Thread marker mark
│
├── theme.ts                          # Mantine theme configuration
├── .env.local                        # Environment variables (not in git)
├── next.config.mjs                   # Next.js configuration
├── tsconfig.json                     # TypeScript configuration
└── package.json                      # Dependencies and scripts
```

## Architecture

### Next.js App Router with Zustand

This Next.js app uses the **App Router architecture** with Zustand for global state:
- **Routes**:
  - `/` - Home page (Dashboard) - `app/page.tsx`
  - `/document/[id]` - Document editing page - `app/document/[id]/page.tsx`
  - `/settings` - Settings page - `app/settings/page.tsx`
- **Navigation**: Uses Next.js `useRouter` for client-side navigation
- **State**: Zustand store (`lib/store.ts`) manages global state across routes
- **Benefits**: Standard Next.js patterns, easier to scale, better code organization

### State Management with Zustand

**Centralized in `lib/store.ts`:**
- Single source of truth for all application state
- **State**: `selectedDocument`, `globalEditor`, `chatPanelOpened`, `selectionContext`, `pendingEnhancement`
- **Actions**: `setSelectedDocument`, `setGlobalEditor`, `setChatPanelOpened`, `toggleChatPanel`, `setSelectionContext`, `setPendingEnhancement`, `resetDocumentState`
- Uses Vercel AI SDK's `useChat()` hook for AI interactions (in document page)
- Global editor pattern: Editor instance stored in Zustand for cross-component access

**Store Interface**:
```typescript
interface AppStore {
  // Document state
  selectedDocument: Document | null;
  setSelectedDocument: (document: Document | null) => void;

  // Global editor instance
  globalEditor: Editor | null;
  setGlobalEditor: (editor: Editor | null) => void;

  // Chat state
  chatPanelOpened: boolean;
  setChatPanelOpened: (opened: boolean) => void;
  toggleChatPanel: () => void;

  // Selection context
  selectionContext: SelectionContext | null;
  setSelectionContext: (context: SelectionContext | null) => void;

  // Pending enhancement
  pendingEnhancement: PendingEnhancement | null;
  setPendingEnhancement: (enhancement: PendingEnhancement | null) => void;

  // Reset state
  resetDocumentState: () => void;
}
```

**Usage Example**:
```typescript
import { useAppStore } from '@/lib/store';

function MyComponent() {
  const { selectedDocument, setSelectedDocument } = useAppStore();
  // Use state and actions as needed
}
```

### Unified Header Architecture

**Pattern**: Single AppShell layout with dynamic header configuration via Zustand

**Implementation** (`lib/header-store.ts` + `app/components/AppHeader.tsx`):
- **AppLayout Wrapper**: Wraps all pages with single AppShell and unified header
- **Header Store**: Zustand store manages header state (title, subtitle, actions, back button)
- **Page Configuration**: Each page configures its header via `setHeader()` in useEffect
- **Theme Aware**: Header uses Mantine theme variables, respects light/dark mode

**Benefits**:
- ✅ No code duplication across pages
- ✅ Consistent theme handling (fixes dark mode bugs)
- ✅ Proper Mantine AppShell pattern
- ✅ Dynamic header content without prop drilling
- ✅ Easy to add new header actions per page

**Example Usage**:
```typescript
// In any page component
import { useHeaderStore } from '@/lib/header-store';
import { IconSettings } from '@tabler/icons-react';

export default function MyPage() {
  const setHeader = useHeaderStore((state) => state.setHeader);

  useEffect(() => {
    setHeader({
      title: 'My Page',
      subtitle: 'Page description',
      showBackButton: true,
      onBack: () => router.push('/'),
      actions: [
        {
          icon: <IconSettings size={20} />,
          label: 'Settings',
          onClick: () => router.push('/settings'),
        },
      ],
    });
  }, [setHeader]);

  return <YourPageContent />;
}
```

**Structure**:
```
app/layout.tsx (root)
  └─> AppLayout wrapper (client component)
      └─> AppShell with unified header
          └─> AppHeader (reads from header store)
          └─> AppShell.Main
              └─> {children} (page content)
```

### Component Architecture

**All components are client components** (`"use client"` directive):
- Required for Mantine UI interactivity
- Required for Tiptap editor
- Required for localStorage access
- API routes remain server-side

### Mantine Integration

**Root Layout** (`app/layout.tsx`):
- Wraps app with `MantineProvider`, `ModalsProvider`, `Notifications`
- Imports all required CSS: `@mantine/core`, `@mantine/notifications`, `@mantine/tiptap`
- Theme defined in `theme.ts` (can be customized)

**PostCSS** (`postcss.config.cjs`):
- Uses `postcss-preset-mantine` for Mantine styles
- Defines breakpoint variables: xs: 36em, sm: 48em, md: 62em, lg: 75em, xl: 88em

### Next.js Configuration

**Important settings** (`next.config.mjs`):
- Optimized package imports for Mantine, Tiptap, and other large libraries
- React Strict Mode enabled
- Server runtime config for longer function timeouts (PDF processing)

**TypeScript** (`tsconfig.json`):
- Path mapping: `@/*` points to project root
- Strict mode enabled
- ES5 target for broad compatibility

**ESLint** (`.eslintrc.json`):
- Extends `next/core-web-vitals`
- Disabled `react/no-unescaped-entities` for better DX

## Key Dependencies

### Core Framework
- **Next.js 15.5.3** - App Router with Server Components
- **React 19.1.1** - Latest React version
- **TypeScript 5.9.2** - Type checking
- **Yarn 4.12.0** - Package manager

### UI & Editor
- **Mantine 8.3.10** - UI component library (`@mantine/core`, `@mantine/hooks`, `@mantine/notifications`, `@mantine/modals`, `@mantine/form`)
- **Tiptap 3.13.0** - Rich text editor with WYSIWYG capabilities
  - @tiptap/react - React integration
  - @tiptap/starter-kit - Core extensions
  - @tiptap/extension-* - Table, image, link support
  - @mantine/tiptap - Mantine integration for Tiptap
- **Tabler Icons** - Icon library
- **React Diff Viewer** - Show before/after comparisons

### AI & Backend
- **Vercel AI SDK (ai) v6.0.x** - AI integration with streaming support
- **@ai-sdk/google v3.0.x** - Google Gemini AI integration
- **@ai-sdk/react v3.0.x** - React hooks for AI (useChat)
- **Google Gemini 2.5 Flash** - Main AI model for text enhancement, PDF conversion, document analysis
- **Sharp** - Image compression for PDFs
- **pdfjs-dist** - PDF parsing and image extraction
- **Marked** - Markdown to HTML conversion

### State Management
- **Zustand 5.0.9** - Lightweight state management library for React

### Utilities
- **Zod** - Schema validation
- **mantine-form-zod-resolver** - Form validation with Zod

## Data Flow

### Document Upload & Enhancement Flow
1. **Dashboard** → User uploads document (PDF/Confluence/.md/.txt)
2. **File Processing** → Converted to HTML, then Tiptap JSON
3. **Metadata Extraction** → AI analyzes document style, tone, vocabulary
4. **Storage** → Document saved to localStorage with metadata
5. **Editor** → User selects text → FloatingMenu appears
6. **Chat** → User clicks "Chat" → ChatPanel opens with selection context
7. **AI Enhancement** → AI receives full document + selection + metadata
8. **Tool Call** → AI calls `update_document` tool with enhanced HTML
9. **Preview** → User sees diff → accepts or rejects
10. **Apply** → Enhanced content replaces selection in editor

### Vercel AI SDK Integration (Important!)

**API Route Handler** (`app/api/ai-chat/route.ts`):
```typescript
// Use streamText() with tool support
const result = streamText({
  model: google('gemini-2.5-flash'),
  system: systemMessage,
  messages: modelMessages,
  tools: { update_document: tool({...}) },
});

// CRITICAL: Must use toDataStreamResponse() for useChat hook compatibility
return result.toDataStreamResponse();
```

**Client Component** (`app/document/[id]/page.tsx`):
```typescript
// useChat() hook from AI SDK 6.0+ with transport pattern
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useAppStore } from '@/lib/store';

// Get state from Zustand store
const { globalEditor, selectionContext, selectedDocument, setPendingEnhancement } = useAppStore();

const { messages, sendMessage, status, setMessages } = useChat({
  transport: new DefaultChatTransport({
    api: '/api/ai-chat',
    // CRITICAL: Use a function to evaluate body dynamically on each request
    // If you use an object, values are evaluated once at mount and won't update
    body: () => ({
      fullDocumentHtml: globalEditor?.getHTML() || '',
      targetBlockHtml: selectionContext?.parentNodeHtml || globalEditor?.getHTML() || '',
      documentName: selectedDocument?.name,
      metadata: selectedDocument?.metadata,
      selectedText: selectionContext?.selectedText,
    }),
  }),
  onToolCall: ({ toolCall }) => {
    // Handle update_document tool call
    if (toolCall.toolName === 'update_document') {
      setPendingEnhancement(toolCall.input);
    }
  },
  onFinish: (message) => {
    console.log('Message finished:', message);
  },
  onError: (error) => {
    console.error('Chat error:', error);
  }
});

// Send messages with sendMessage() (AI SDK 6.0+)
await sendMessage({
  text: userMessage,
});
```

**Key Points (AI SDK 6.0)**:
- Use `DefaultChatTransport` with `transport` parameter (not plain `api`)
- **CRITICAL**: `body` must be a function `() => ({...})` to evaluate dynamically on each request, not a plain object
- Use `sendMessage({ text })` not `append({ role, content })`
- API must return `toDataStreamResponse()` not `toTextStreamResponse()`
- `onToolCall` handles AI tool invocations (like update_document)
- Messages use `UIMessage` type with `parts` array (not `content` string)
- Extract text from messages: `msg.parts.filter(p => p.type === 'text').map(p => p.text)`

### Global Editor Pattern with Zustand

**Why**: Tiptap editor instance needs to be accessed from multiple components and pages

**Implementation**:
- Editor instance stored in Zustand store (`globalEditor` state)
- `setGlobalEditor(editor)` called in `TiptapEditor` component on mount
- Accessed from document page for HTML extraction
- Used in AI API calls to get current document content

**Example** (`app/components/editor/TiptapEditor.tsx`):
```typescript
import { useAppStore } from '@/lib/store';

export function TiptapEditor() {
  const setGlobalEditor = useAppStore((state) => state.setGlobalEditor);

  const editor = useEditor({
    // ... config
  });

  useEffect(() => {
    if (editor) {
      setGlobalEditor(editor);
    }
    return () => {
      setGlobalEditor(null);
    };
  }, [editor, setGlobalEditor]);

  // ... rest of component
}
```

### Persistent Selection Highlight

**Why**: When user selects text and focuses on ChatPanel input, the browser's native selection disappears, making it unclear what text they're asking about.

**Solution**: Apply a visual highlight (light blue, `#E3F2FD`) to persist the selection visually:

**Implementation** (lib/tiptap-helpers.ts):
```typescript
// Apply highlight when chat opens with selection
applyActiveSelectionHighlight(editor, from, to);

// Remove highlight when:
// - Chat panel closes
// - Enhancement is applied
// - User navigates back to dashboard
removeActiveSelectionHighlight(editor);
```

**Styling** (app/globals.css):
- Light blue background (`#E3F2FD`) with subtle border glow
- Slightly more prominent on hover for feedback
- Uses Tiptap's Highlight extension with `multicolor: true`

**User Flow**:
1. User selects text in editor
2. Clicks "Ask AI" button
3. Selection gets light blue highlight (persists even when focus moves)
4. User types in ChatPanel while seeing what they selected
5. Highlight removed when chat closes or enhancement applies

## Migration Summary (Completed 2026-01-03)

### What Was Migrated
✅ **All 4 API Routes** - Converted Vercel Functions to Next.js Route Handlers
✅ **All Components** - Moved to `app/components/` with client directives
✅ **All Utilities** - Copied `lib/` and `types/` directories
✅ **All Extensions** - Custom Tiptap extensions for thread markers
✅ **State Management** - Preserved original App.tsx architecture
✅ **Build Success** - TypeScript compilation and linting passing

### Key Changes Made
1. **Import Paths**: Updated from `@/components/` to `@/app/components/`
2. **API Format**: Changed from Vercel Function exports to Next.js Route Handlers
3. **Streaming API**: Updated to use `result.toTextStreamResponse()`
4. **Client Directives**: Added `"use client"` to all interactive components
5. **Pages Location**: Moved to `app/_pages/` to avoid Pages Router conflicts
6. **Zod Validation**: Changed `validation.error.errors` to `validation.error.issues`
7. **Type Assertions**: Added type casts for AI SDK message compatibility

## API Endpoints

### POST /api/ai-chat
**Purpose**: AI chat with streaming responses and document update tool calling
**Location**: `app/api/ai-chat/route.ts`
**Input**:
- `messages` - Chat history from useChat() hook
- `fullDocumentHtml` - Complete document for context
- `targetBlockHtml` - Selected text block with parent node
- `documentName` - Optional document title
- `metadata` - Document style guide and key terms
- `selectedText` - Current selection

**Output**: Streaming text response with optional tool calls
**Tool**: `update_document` - Returns `updated_html` and `explanation`

### POST /api/analyze-document
**Purpose**: Extract document metadata using Gemini AI
**Location**: `app/api/analyze-document/route.ts`
**Input**:
- `fullDocumentHtml` - Document HTML
- `documentName` - Optional document title

**Output**:
- `summary` - 3-5 sentence summary
- `styleGuide` - Tone, vocabulary, perspective, technical level, common patterns
- `keyTerms` - Important terms to preserve
- `documentType` - Category (API docs, user guide, etc.)

### POST /api/confluence-fetch
**Purpose**: Fetch and sanitize HTML from Confluence pages
**Location**: `app/api/confluence-fetch/route.ts`
**Input**:
- `confluenceUrl` - Full page URL
- `confluenceToken` - API token
- `confluenceEmail` - Optional email for Basic Auth

**Output**:
- `content` - Sanitized HTML
- `title` - Page title
- `version` - Page version number
- `lastModified` - ISO timestamp

### POST /api/pdf-to-html
**Purpose**: Convert PDF to HTML with embedded base64 images
**Location**: `app/api/pdf-to-html/route.ts`
**Input**:
- `fileData` - Base64 encoded PDF
- `fileName` - Original filename

**Output**:
- `html` - Converted HTML with embedded images
- `imageCount` - Number of images extracted
- `model` - AI model used (gemini-2.5-flash)

**Process**:
1. Extract images from PDF using pdfjs-dist
2. Compress images with Sharp (JPEG quality 80)
3. Use Gemini AI to convert PDF text to structured HTML
4. Replace placeholders with actual base64 image tags

## Important Implementation Details

### Content Format & Conversions

**Storage Format**: Tiptap JSON
**Why**: Native format for Tiptap editor, supports all formatting

**Import Flow**:
```
PDF/Confluence/.md/.txt → HTML → Tiptap JSON → localStorage
```

**Enhancement Flow**:
```
Tiptap JSON → HTML → AI API → Enhanced HTML → Tiptap JSON
```

**Converters** (`lib/content-converters.ts`):
- `markdownToHtml()` - Uses marked library
- `textToHtml()` - Wraps lines in `<p>` tags
- `htmlToTiptap()` - Parses HTML into Tiptap JSON
- `tiptapToHtml()` - Extracts HTML from Tiptap JSON

### Tiptap Editor Configuration

**Extensions** (`lib/tiptap-config.ts`):
- StarterKit (basic formatting)
- Table, TableRow, TableCell, TableHeader
- Image, Link
- TextAlign, TextStyle, Color
- Highlight, Underline, Subscript, Superscript
- CodeBlockLowlight (syntax highlighting)
- Custom: ThreadMarker, ActiveThreadDecoration

**SSR Configuration** (`app/components/editor/TiptapEditor.tsx`):
- **CRITICAL**: Must set `immediatelyRender: false` in `useEditor()` hook
- Prevents hydration mismatches in Next.js SSR
- Required for all Tiptap editors in Next.js App Router

**Selection Helpers** (`lib/tiptap-helpers.ts`):
- `extractSelectionContext()` - Gets selected text + parent node HTML + positions
- `hasSelection()` - Checks if text is selected
- Used to get context for AI enhancement

### Document Storage (localStorage)

**Location**: `lib/storage.ts`
**Key Pattern**: `doc-enhancer-{documentId}`
**Document Object**:
```typescript
{
  id: string;
  name: string;
  content: TiptapJSON;  // Editor content
  createdAt: ISO timestamp;
  updatedAt: ISO timestamp;
  metadata?: DocumentMetadata;  // AI-extracted
  threads?: Thread[];  // Discussion threads
}
```

**Important**: All localStorage operations must be in client components with proper checks:
```typescript
if (typeof window !== 'undefined') {
  // Safe to use localStorage
}
```

### Document Metadata Structure

**Purpose**: Maintain document consistency during AI enhancements

**Structure**:
```typescript
{
  summary: string;  // 3-5 sentences
  styleGuide: {
    tone: string;  // "formal technical", "conversational", etc.
    vocabulary: string[];  // Domain-specific terms
    perspective: string;  // "first-person", "imperative", etc.
    technicalLevel: string;  // "beginner", "intermediate", "expert"
    commonPatterns: string[];  // Recurring structures
  };
  keyTerms: string[];  // Terms to preserve exactly
  documentType: string;  // "API documentation", "user guide", etc.
}
```

**Usage**: Passed to AI API in every enhancement request to maintain voice and style

### Environment Variables

**Required** (`.env.local`):
```bash
GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
```

**Optional** (for Confluence):
```bash
CONFLUENCE_TOKEN=your_confluence_token
CONFLUENCE_EMAIL=your_email@domain.com
```

## Known Issues & Notes

1. **localStorage Warning**: Build shows "localStorage is not defined" warning during static generation - this is expected and doesn't affect runtime
2. **Thread Features**: Thread markers and discussions are partially implemented from source project
3. **Settings Page**: Confluence credentials can be configured in Settings
4. **Image Size**: PDF images are compressed to JPEG quality 80 to balance quality and file size
5. **Streaming**: AI responses use streaming for real-time feedback

## Future Enhancements (From Source Project)

- Thread discussions with AI (partially migrated)
- Active thread highlighting
- Thread status management (active/resolved/archived)
- Keyboard shortcuts for thread creation
- Enhancement history tracking
