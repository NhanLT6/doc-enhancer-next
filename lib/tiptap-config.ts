import { Link } from '@mantine/tiptap';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { Color } from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import { Image } from '@tiptap/extension-image';
import { Table } from '@tiptap/extension-table';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableRow } from '@tiptap/extension-table-row';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Underline from '@tiptap/extension-underline';
import type { Extensions } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { common, createLowlight } from 'lowlight';
import { ThreadMarker } from '@/extensions/ThreadMarker';

// Create lowlight instance with common languages
const lowlight = createLowlight(common);

/**
 * Get Tiptap extensions configured for Doc Enhancer
 */
export function getTiptapExtensions(): Extensions {
  return [
    // StarterKit includes: Bold, Italic, Strike, Code, Paragraph, Heading,
    // BulletList, OrderedList, ListItem, CodeBlock, Blockquote, HardBreak, etc.
    // Note: StarterKit configuration needs to disable default codeBlock to use lowlight
    StarterKit.configure({
      heading: {
        levels: [1, 2, 3, 4, 5, 6],
      },
      codeBlock: false, // Disable default codeBlock to use lowlight
    }),

    // Table support
    Table.configure({
      resizable: true,
      HTMLAttributes: {
        class: 'tiptap-table',
      },
    }),
    TableRow,
    TableCell,
    TableHeader,

    // Image support with base64 embedding
    Image.configure({
      inline: false,
      allowBase64: true, // Critical for embedded images
      HTMLAttributes: {
        class: 'tiptap-image',
      },
    }),

    // Link support (Mantine version)
    Link,

    // Text formatting extensions
    Highlight.configure({
      multicolor: true, // Allow multiple highlight colors
    }),
    Underline,
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    TextStyle,
    Color,

    // Code Syntax Highlighting
    CodeBlockLowlight.configure({
      lowlight,
    }),

    // Thread marker for discussions
    ThreadMarker.configure({
      HTMLAttributes: {
        class: 'thread-marker',
      },
    }),
  ];
}

/**
 * Default Tiptap editor options
 */
export const defaultEditorOptions = {
  extensions: getTiptapExtensions(),
  editorProps: {
    attributes: {
      class: 'tiptap-editor',
      style: 'outline: none; min-height: 200px; padding: 1rem;',
    },
  },
};

/**
 * Sanitize HTML for Tiptap (remove potentially unsafe attributes)
 */
export function sanitizeHtmlForTiptap(html: string): string {
  // Basic sanitization - can be expanded as needed
  // Remove script tags and event handlers
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/on\w+='[^']*'/gi, '');
}

/**
 * Convert markdown image placeholders to HTML img tags
 * Example: {{IMAGE_0}} → <img src="data:image/jpeg;base64,..." />
 */
export function convertImagePlaceholdersToHtml(markdown: string, images: Array<{ data: string; alt: string }>): string {
  let html = markdown;

  // Replace each placeholder with actual image tag
  images.forEach((image, index) => {
    const placeholder = `{{IMAGE_${index}}}`;
    const imgTag = `<img src="${image.data}" alt="${image.alt}" />`;
    html = html.replace(new RegExp(placeholder, 'g'), imgTag);
  });

  return html;
}

/**
 * Extract base64 images from HTML and return both cleaned HTML and image array
 * Useful for storage optimization (can store images separately if needed)
 */
export function extractImagesFromHtml(html: string): {
  html: string;
  images: Array<{ data: string; alt: string; placeholder: string }>;
} {
  const images: Array<{ data: string; alt: string; placeholder: string }> = [];
  let processedHtml = html;

  // Find all img tags with base64 src
  const imgRegex = /<img[^>]+src="(data:image\/[^;]+;base64,[^"]+)"[^>]*alt="([^"]*)"[^>]*\/?>/gi;
  let match: RegExpExecArray | null = null;
  let index = 0;

  match = imgRegex.exec(html);
  while (match !== null) {
    const [fullTag, dataSrc, alt] = match;
    const placeholder = `{{IMAGE_${index}}}`;

    images.push({
      data: dataSrc,
      alt: alt || `Image ${index}`,
      placeholder,
    });

    // Replace img tag with placeholder
    processedHtml = processedHtml.replace(fullTag, placeholder);
    index++;
    match = imgRegex.exec(html);
  }

  return { html: processedHtml, images };
}
