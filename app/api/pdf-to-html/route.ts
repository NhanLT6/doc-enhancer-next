/**
 * Next.js Route Handler: Convert PDF to HTML using Gemini AI
 * Endpoint: POST /api/pdf-to-html
 * Features:
 * - Converts PDF text to HTML
 * - Extracts embedded images as base64 data URIs
 * - Embeds images directly in HTML as <img> tags
 * - Uses Gemini for intelligent content conversion
 */

import { google } from '@ai-sdk/google';
import { generateText } from 'ai';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import sharp from 'sharp';
import { z } from 'zod';

// ========== PDF.js Type Definitions ==========

interface PDFPageProxy {
  getOperatorList: () => Promise<{ fnArray: number[]; argsArray: unknown[][] }>;
  objs: {
    get: (name: string, callback: (obj: PDFImageObject | null) => void) => void;
  };
}

interface PDFImageObject {
  data?: Uint8ClampedArray | Uint8Array;
  width?: number;
  height?: number;
  kind?: number;
}

// ========== Request/Response Schemas ==========

const requestSchema = z.object({
  fileData: z.string().min(1, 'fileData is required'),
  fileName: z.string().min(1, 'fileName is required'),
});

interface PdfToHtmlResponse {
  html: string;
  imageCount: number;
  model: string;
}

// ========== PDF to HTML Conversion Prompt ==========

function buildPdfToHtmlPrompt(imageCount: number): string {
  return `Convert this PDF document to well-formatted HTML. Follow these rules EXACTLY:

CRITICAL FORMATTING RULES:
1. **Headers**: Use proper hierarchy
   - Document title → <h1>
   - Major sections → <h2>
   - Subsections → <h3>

2. **Line Breaks**: Preserve original line breaks
   - Use <p> tags for paragraphs
   - Use <br> for line breaks within contact info, addresses, dates
   - Don't wrap everything in a single paragraph

3. **Lists**:
   - Use <ul> and <li> for bullet points
   - Use <ol> and <li> for numbered lists

4. **Emphasis**:
   - Use <strong> for labels and important terms
   - Use <em> for emphasis

5. **Tables**:
   - Use proper <table>, <thead>, <tbody>, <tr>, <th>, <td> structure
   - Add appropriate spacing and formatting

6. **Images**:
   ${imageCount > 0 ? `- IMPORTANT: Replace actual visible images with placeholders {{IMAGE_0}}, {{IMAGE_1}}, etc. (we have ${imageCount} images)` : '- No images detected in this PDF'}
   - ONLY replace actual visible images (photos, logos, diagrams, charts)
   - DO NOT create placeholders for:
     * Page breaks
     * Blank spaces
     * Decorative lines or borders
     * Background patterns
     * Whitespace between sections

REQUIREMENTS:
- Output ONLY HTML (no explanations, no code fences, no DOCTYPE, no <html>, <head>, or <body> tags)
- Start directly with content (first tag should be content like <h1> or <p>)
- Use proper heading hierarchy
- Use semantic HTML tags
- Preserve line breaks with <br> where appropriate
- Use proper list structures
${imageCount > 0 ? `- Replace images with {{IMAGE_N}} placeholders (0 to ${imageCount - 1})` : '- No image placeholders needed'}`;
}

// ========== PDF Image Extraction Utilities ==========

interface ExtractedImage {
  data: string; // Base64 data URI
  width: number;
  height: number;
  pageNumber: number;
  imageIndex: number;
  format: 'jpeg' | 'png' | 'webp' | 'unknown';
}

interface ImageExtractionResult {
  images: ExtractedImage[];
  totalPages: number;
  totalImages: number;
}

async function extractImagesFromPDF(pdfBuffer: Buffer | Uint8Array): Promise<ImageExtractionResult> {
  const images: ExtractedImage[] = [];

  try {
    const loadingTask = pdfjsLib.getDocument({
      data: pdfBuffer,
      verbosity: 0,
    });

    const pdf = await loadingTask.promise;
    const totalPages = pdf.numPages;

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const pageImages = await extractImagesFromPage(page, pageNum);
      images.push(...pageImages);
    }

    return {
      images,
      totalPages,
      totalImages: images.length,
    };
  } catch (error) {
    console.error('Error extracting images from PDF:', error);
    throw new Error(`Failed to extract images: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

async function extractImagesFromPage(page: PDFPageProxy, pageNumber: number): Promise<ExtractedImage[]> {
  const images: ExtractedImage[] = [];
  let imageIndex = 0;

  try {
    const operatorList = await page.getOperatorList();
    const resources = page.objs;

    for (let i = 0; i < operatorList.fnArray.length; i++) {
      const op = operatorList.fnArray[i];
      const args = operatorList.argsArray[i];

      if (op === 85 || op === 86) {
        const imageName = args[0] as string;

        try {
          const imgObj = await new Promise<PDFImageObject | null>((resolve, reject) => {
            resources.get(imageName, (obj: PDFImageObject | null) => {
              if (obj) resolve(obj);
              else reject(new Error('Image object not found'));
            });
          });

          if (imgObj?.data) {
            const extractedImage = await processImageObject(imgObj, pageNumber, imageIndex);
            if (extractedImage) {
              images.push(extractedImage);
              imageIndex++;
            }
          }
        } catch (err) {
          console.warn(`Could not extract image ${imageName} from page ${pageNumber}:`, err);
        }
      }
    }
  } catch (error) {
    console.warn(`Error processing page ${pageNumber}:`, error);
  }

  return images;
}

async function processImageObject(
  imgObj: PDFImageObject,
  pageNumber: number,
  imageIndex: number
): Promise<ExtractedImage | null> {
  try {
    const { width, height, data, kind } = imgObj;

    if (!data || !width || !height) {
      return null;
    }

    // Determine pixel format from kind
    // kind: 1 = grayscale, 2 = RGB, 3 = RGBA
    let channels: 1 | 2 | 3 | 4;
    if (kind === 1) {
      channels = 1; // Grayscale
    } else if (kind === 2) {
      channels = 3; // RGB
    } else if (kind === 3) {
      channels = 4; // RGBA
    } else {
      console.warn(`Unknown image kind: ${kind}`);
      return null;
    }

    // Convert raw pixel data to compressed JPEG using sharp
    const buffer = Buffer.from(data);
    const encodedBuffer = await sharp(buffer, {
      raw: {
        width,
        height,
        channels,
      },
    })
      .jpeg({ quality: 80 }) // Good balance between quality and size
      .toBuffer();

    const base64 = encodedBuffer.toString('base64');

    return {
      data: `data:image/jpeg;base64,${base64}`,
      width,
      height,
      pageNumber,
      imageIndex,
      format: 'jpeg',
    };
  } catch (error) {
    console.warn('Error processing image object:', error);
    return null;
  }
}

// ========== Route Handler ==========

export async function POST(req: Request) {
  try {
    // Parse request body
    const body = await req.json();

    // Validate request body with Zod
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

    const { fileData, fileName } = validation.data;

    console.log(`Converting PDF to HTML: ${fileName} (${fileData.length} bytes base64)`);

    // Step 1: Extract images from PDF
    console.log('Extracting images from PDF...');
    const pdfBuffer = Buffer.from(fileData, 'base64');
    const pdfData = new Uint8Array(pdfBuffer);
    let extractedImages: ImageExtractionResult | null = null;
    let imageCount = 0;

    try {
      extractedImages = await extractImagesFromPDF(pdfData);
      imageCount = extractedImages.totalImages;
      console.log(`Extracted ${imageCount} images from ${extractedImages.totalPages} pages`);
    } catch (imgError) {
      console.warn('Failed to extract images, continuing without them:', imgError);
      // Continue without images - don't fail the entire conversion
    }

    // Step 2: Use Gemini to convert PDF to HTML
    const { text } = await generateText({
      model: google('gemini-2.5-flash'),
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'file',
              data: fileData,
              mediaType: 'application/pdf',
            },
            {
              type: 'text',
              text: `${buildPdfToHtmlPrompt(imageCount)}

Document: ${fileName}`,
            },
          ],
        },
      ],
      temperature: 0.2, // Lower temperature for accurate extraction
    });

    if (!text || text.trim().length === 0) {
      console.error('No HTML generated');
      return Response.json(
        {
          error: 'No content generated by AI',
          details: 'The AI did not return any content. The PDF might be empty or unreadable.',
        },
        { status: 500 }
      );
    }

    // Step 3: Replace {{IMAGE_N}} placeholders with actual <img> tags
    let htmlContent = text;

    if (extractedImages && extractedImages.images.length > 0) {
      extractedImages.images.forEach((img, index) => {
        const placeholder = `{{IMAGE_${index}}}`;
        const imgTag = `<img src="${img.data}" alt="Image ${index + 1} from ${fileName}" width="${img.width}" height="${img.height}" />`;
        htmlContent = htmlContent.replace(new RegExp(placeholder, 'g'), imgTag);
      });
    }

    // Remove any remaining placeholders that don't have corresponding images
    htmlContent = htmlContent.replace(/\{\{IMAGE_\d+\}\}/g, '');

    console.log(
      `Successfully converted PDF to HTML: ${fileName} (${htmlContent.length} chars, ${imageCount} images embedded)`
    );

    const result: PdfToHtmlResponse = {
      html: htmlContent,
      imageCount,
      model: 'gemini-2.5-flash',
    };

    return Response.json(result);
  } catch (error) {
    console.error('Failed to convert PDF:', error);
    return Response.json(
      {
        error: 'Failed to convert PDF to HTML',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
