/**
 * Computes cosine similarity between a query embedding vector and resume chunks.
 * In-memory vector similarity calculation for precise section matching.
 */

function cosineSimilarity(vecA, vecB) {
  if (vecA.length !== vecB.length) {
    throw new Error('Vector dimensions do not match');
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Ranks chunks by highest similarity to query vector.
 * @param {number[]} queryEmbedding - Target embedding vector
 * @param {Array} chunks - Array of chunk objects with embeddings
 * @param {number} topK - Number of top matching chunks to return
 * @returns {Array} Top K matching chunks sorted by similarity
 */
export function findSimilarChunks(queryEmbedding, chunks, topK = 5) {
  const scoredChunks = chunks.map(chunk => ({
    text: chunk.text,
    similarity: cosineSimilarity(queryEmbedding, chunk.embedding)
  }));

  scoredChunks.sort((a, b) => b.similarity - a.similarity);
  return scoredChunks.slice(0, topK);
}
