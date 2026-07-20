/**
 * Resume Chunking & Vector Embedding Service
 *
 * Splitting Strategy:
 * 1. Paragraph Splitting: Resumes are section-structured. Splitting on double-newlines
 *    keeps "Work Experience" or "Technical Skills" sections intact.
 * 2. Overlap Handling: Long sections are split into MAX_CHARS (800) chunks with
 *    OVERLAP (100) characters carried over to prevent skills from being split mid-sentence.
 */

const MAX_CHARS = 800;
const OVERLAP   = 100;

/**
 * Splits extracted resume text into semantically coherent overlapping chunks.
 * @param {string} rawText Extracted text from PDF parser
 * @returns {string[]} Non-empty chunk strings ready for vector embedding
 */
export function chunkText(rawText) {
  if (!rawText || typeof rawText !== 'string') return [];

  const paragraphs = rawText
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const chunks = [];

  for (const para of paragraphs) {
    if (para.length <= MAX_CHARS) {
      chunks.push(para);
    } else {
      let start = 0;
      while (start < para.length) {
        const end = Math.min(start + MAX_CHARS, para.length);
        chunks.push(para.slice(start, end));
        start += MAX_CHARS - OVERLAP;
      }
    }
  }

  return chunks.filter((c, i) => c !== chunks[i - 1]);
}

/**
 * Generates vector embeddings for an array of resume text chunks.
 * Sequential execution protects against provider rate limits.
 * @param {string[]} chunkTexts Array of text chunks
 * @returns {Promise<{ text: string, embedding: number[] }[]>}
 */
export async function generateEmbeddings(chunkTexts) {
  const { generateEmbedding } = await import('./ai/aiService.js');
  const results = [];

  for (const text of chunkTexts) {
    const embedding = await generateEmbedding({ text });
    results.push({ text, embedding });
  }

  return results;
}
