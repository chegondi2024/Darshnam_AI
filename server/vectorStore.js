// server/vectorStore.js
// Simple in‑memory vector store placeholder.
// In a production setup you would replace this with a proper vector DB
// (e.g., SQLite with the "vector" extension, Pinecone, or pgvector).

const crypto = require('crypto');

// Helper to generate a deterministic pseudo‑embedding from a string.
// For demo purposes we hash the text and turn the hash into a float array.
function textToEmbedding(text, dim = 64) {
  const hash = crypto.createHash('sha256').update(text).digest();
  const arr = new Float32Array(dim);
  for (let i = 0; i < dim; i++) {
    // Use two bytes per dimension to get a number between 0 and 1
    const byte1 = hash[i % hash.length];
    const byte2 = hash[(i + 1) % hash.length];
    arr[i] = (byte1 << 8 | byte2) / 65535;
  }
  return Array.from(arr);
}

function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB) + 1e-10);
}

class VectorStore {
  constructor() {
    this.documents = []; // [{id, text, embedding, metadata}]
  }

  async init() {
    // No external DB to initialise for the placeholder.
    return;
  }

  async addDocuments(docs) {
    // docs: [{id, text, metadata}]
    for (const doc of docs) {
      const embedding = textToEmbedding(doc.text);
      this.documents.push({
        id: doc.id,
        text: doc.text,
        embedding,
        metadata: doc.metadata || {}
      });
    }
  }

  async semanticSearch(query, topK = 5) {
    const qEmb = textToEmbedding(query);
    const scores = this.documents.map(doc => ({
      id: doc.id,
      text: doc.text,
      metadata: doc.metadata,
      score: cosineSimilarity(qEmb, doc.embedding)
    }));
    scores.sort((a, b) => b.score - a.score);
    return scores.slice(0, topK);
  }
}

module.exports = new VectorStore();
