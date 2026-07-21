// Unified AI Provider Service
// Handles primary and fallback AI provider execution (Groq primary, Gemini fallback).

import { groqCompletion } from './groqClient.js';
import { geminiEmbedding, geminiCompletion } from './geminiClient.js';

/**
 * Creates a deterministic normalized float vector fallback if embedding APIs fail or hit quota.
 */
function createFallbackEmbedding(text, dim = 768) {
  const vec = new Array(dim).fill(0);
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    const idx = (code * (i + 1) * 31) % dim;
    vec[idx] += (code % 10) / 10;
  }
  const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0)) || 1;
  return vec.map(v => v / norm);
}

/**
 * generateEmbedding({ text }) → number[]
 * Returns a float vector array for a single text string using Gemini embeddings.
 * Falls back gracefully to deterministic vector encoding if provider fails or quota limits apply.
 */
export async function generateEmbedding({ text }) {
  try {
    return await geminiEmbedding(text);
  } catch (geminiErr) {
    console.warn('[aiService] Gemini embedding unavailable, using deterministic vector fallback:', geminiErr.message);
    return createFallbackEmbedding(text);
  }
}

/**
 * generateCompletion({ systemPrompt, userPrompt, stream, jsonMode })
 * Primary: Groq (Llama 3.3 70B, supports fast streaming)
 * Fallback: Gemini 1.5 Flash (non-streaming fallback on Groq failure)
 */
export async function generateCompletion({ systemPrompt = '', userPrompt, stream = false, jsonMode = false }) {
  try {
    return await groqCompletion({ systemPrompt, userPrompt, stream, jsonMode });
  } catch (groqErr) {
    if (stream) {
      throw new Error(`Groq streaming service unavailable: ${groqErr.message}`);
    }
    console.warn('[aiService] Groq completion failed, falling back to Gemini:', groqErr.message);
    try {
      return await geminiCompletion({ systemPrompt, userPrompt, jsonMode });
    } catch (geminiErr) {
      throw new Error(`AI completion failed across both providers. Groq: ${groqErr.message} | Gemini: ${geminiErr.message}`);
    }
  }
}
