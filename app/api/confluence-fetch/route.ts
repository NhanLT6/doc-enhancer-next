/**
 * Next.js Route Handler: Fetch content from Confluence
 * Endpoint: POST /api/confluence-fetch
 * Returns: HTML content (sanitized for Tiptap compatibility)
 */

interface ConfluenceResponse {
  content: string; // HTML content (sanitized for Tiptap)
  title: string;
  version: number;
  lastModified: string;
}

/**
 * Sanitize Confluence HTML for Tiptap compatibility
 * - Removes script tags and unsafe attributes
 * - Preserves tables, lists, images, and formatting
 * - Converts Confluence-specific tags to standard HTML
 */
function sanitizeConfluenceHtml(html: string): string {
  let sanitized = html;

  // Remove script tags and their content
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

  // Remove event handlers and javascript: links
  sanitized = sanitized.replace(/on\w+="[^"]*"/gi, '');
  sanitized = sanitized.replace(/on\w+='[^']*'/gi, '');
  sanitized = sanitized.replace(/javascript:[^"']*/gi, '');

  // Convert Confluence storage format tags to standard HTML
  // Confluence uses <ac:structured-macro> and other custom tags
  // For now, we'll preserve them and let Tiptap handle or ignore them

  // Clean up excessive whitespace while preserving structure
  sanitized = sanitized.replace(/\n\s*\n\s*\n/g, '\n\n');

  return sanitized;
}

/**
 * Extract page ID from Confluence URL
 * Supports formats:
 * - https://domain.atlassian.net/wiki/spaces/SPACE/pages/123456/Page+Title
 * - https://domain.confluence.com/pages/123456
 */
function extractPageId(url: string): string | null {
  try {
    // Match pattern: /pages/{pageId}/
    const match = url.match(/\/pages\/(\d+)/);
    return match ? match[1] : null;
  } catch (error) {
    console.error('Failed to extract page ID:', error);
    return null;
  }
}

/**
 * Extract base URL from Confluence URL
 */
function extractBaseUrl(url: string): string | null {
  try {
    const urlObj = new URL(url);
    return `${urlObj.protocol}//${urlObj.host}`;
  } catch (error) {
    console.error('Failed to extract base URL:', error);
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { confluenceUrl, confluenceToken, confluenceEmail } = body;

    // Validate input
    if (!confluenceUrl || typeof confluenceUrl !== 'string') {
      return Response.json(
        {
          error: 'Missing or invalid confluenceUrl parameter',
        },
        { status: 400 }
      );
    }

    // Extract page ID from URL
    const pageId = extractPageId(confluenceUrl);
    if (!pageId) {
      return Response.json(
        {
          error: 'Invalid Confluence URL format. Could not extract page ID.',
        },
        { status: 400 }
      );
    }

    // Extract base URL
    const baseUrl = extractBaseUrl(confluenceUrl);
    if (!baseUrl) {
      return Response.json(
        {
          error: 'Invalid Confluence URL format. Could not extract base URL.',
        },
        { status: 400 }
      );
    }

    // Use credentials from request or environment
    const token = confluenceToken || process.env.CONFLUENCE_TOKEN;
    const email = confluenceEmail || process.env.CONFLUENCE_EMAIL;

    if (!token) {
      return Response.json(
        {
          error: 'Confluence credentials not provided. Please configure them in Settings.',
        },
        { status: 400 }
      );
    }

    // Fetch page content from Confluence API
    const apiUrl = `${baseUrl}/wiki/rest/api/content/${pageId}?expand=body.storage,version`;

    // Create Basic Auth header
    const auth = email ? Buffer.from(`${email}:${token}`).toString('base64') : token; // If no email, assume token is already formatted

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        Authorization: `Basic ${auth}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Confluence API error:', response.status, errorText);

      if (response.status === 401) {
        return Response.json(
          {
            error: 'Authentication failed. Check your Confluence credentials.',
          },
          { status: 401 }
        );
      }

      if (response.status === 404) {
        return Response.json(
          {
            error: 'Page not found. Check the Confluence URL.',
          },
          { status: 404 }
        );
      }

      return Response.json(
        {
          error: `Confluence API error: ${response.statusText}`,
        },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Extract relevant data and sanitize HTML
    const rawHtml = data.body?.storage?.value || '';
    const sanitizedHtml = sanitizeConfluenceHtml(rawHtml);

    const result: ConfluenceResponse = {
      content: sanitizedHtml,
      title: data.title || 'Untitled',
      version: data.version?.number || 1,
      lastModified: data.version?.when || new Date().toISOString(),
    };

    return Response.json(result);
  } catch (error) {
    console.error('Failed to fetch from Confluence:', error);
    return Response.json(
      {
        error: 'Failed to fetch from Confluence',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
