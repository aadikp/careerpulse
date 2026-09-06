import Groq from 'groq-sdk';

let _client = null;
function getClient() {
  if (!_client) {
    if (!process.env.GROQ_API_KEY) throw new Error('GROQ_API_KEY is not set in environment variables');
    _client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return _client;
}

const EMBED_MODEL = 'nomic-embed-text';
const COMPLETION_MODEL = 'groq/compound-mini';

/**
 * Generates 768-dim vector embedding via Groq API.
 */
export async function groqEmbedding(text) {
  const client = getClient();
  const response = await client.embeddings.create({
    model: EMBED_MODEL,
    input: text,
  });
  return response.data[0].embedding;
}

/**
 * Generates completion output (string or streaming iterable) via Groq API.
 */
export async function groqCompletion({ systemPrompt, userPrompt, stream = false, jsonMode = false }) {
  const client = getClient();
  const messages = [];
  if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
  messages.push({ role: 'user', content: userPrompt });

  const options = {
    model: COMPLETION_MODEL,
    messages,
    stream,
    max_tokens: 900,
  };
  
  if (jsonMode) {
    options.response_format = { type: 'json_object' };
  }

  const response = await client.chat.completions.create(options);
  
  if (stream) return response;
  return response.choices[0]?.message?.content || '';
}
