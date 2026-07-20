// Unified AI Provider Service
// Handles primary and fallback AI provider execution (Groq primary, Gemini fallback).

import { groqCompletion } from './groqClient.js';
import { geminiEmbedding, geminiCompletion } from './geminiClient.js';

/**
 * generateEmbedding({ text }) → number[]
 * Returns a float vector array for a single text string using Gemini embeddings.
 */
export async function generateEmbedding({ text }) {
  try {
    return await geminiEmbedding(text);
  } catch (geminiErr) {
    throw new Error(`Embedding service failed: ${geminiErr.message}`);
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
