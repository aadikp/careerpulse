import { GoogleGenerativeAI, TaskType } from '@google/generative-ai';

let _client = null;
function getClient() {
  if (!_client) {
    if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is not set in environment variables');
    _client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return _client;
}

// Forces outputDimensionality: 768 to match vector dimension compatibility across providers
const EMBED_MODEL = 'gemini-embedding-001';
const COMPLETION_MODEL = 'gemini-1.5-flash';

/**
 * Generates a 768-dimensional embedding vector using Gemini API.
 */
export async function geminiEmbedding(text) {
  const client = getClient();
  const model  = client.getGenerativeModel({ model: EMBED_MODEL });
  const result = await model.embedContent({
    content: { parts: [{ text }] },
    taskType: TaskType.RETRIEVAL_DOCUMENT,
    outputDimensionality: 768,
  });
  return result.embedding.values;
}

/**
 * Generates text completion using Gemini 1.5 Flash fallback model.
 */
export async function geminiCompletion({ systemPrompt, userPrompt, jsonMode = false }) {
  const client = getClient();
  const options = { model: COMPLETION_MODEL };
  
  if (systemPrompt) {
    options.systemInstruction = {
      role: 'system',
      parts: [{ text: systemPrompt }],
    };
  }

  if (jsonMode) {
    options.generationConfig = { responseMimeType: 'application/json' };
  }

  const model = client.getGenerativeModel(options);
  const result = await model.generateContent(userPrompt);
  return result.response.text();
}
