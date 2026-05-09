import { describe, test, expect } from 'bun:test';

// We replicate the core pure functions from src/lib/rag.ts for unit testing
// (avoiding Prisma dependency in unit tests)

const MAX_CHUNK_SIZE = 500;
const CHUNK_OVERLAP = 50;

/**
 * Split text into chunks by paragraphs with overlap (from rag.ts)
 */
function chunkText(text: string, maxChunkSize: number = MAX_CHUNK_SIZE, overlap: number = CHUNK_OVERLAP): string[] {
  const cleaned = text.replace(/\r\n/g, '\n').trim();
  const paragraphs = cleaned.split(/\n\n+/).filter(p => p.trim().length > 0);

  const chunks: string[] = [];
  let currentChunk = '';

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    if (!trimmed) continue;

    if (currentChunk.length + trimmed.length + 2 <= maxChunkSize) {
      if (currentChunk) {
        currentChunk += '\n\n' + trimmed;
      } else {
        currentChunk = trimmed;
      }
    } else {
      if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
      }

      if (trimmed.length > maxChunkSize) {
        const sentences = trimmed.split(/(?<=[.!?])\s+/);
        currentChunk = '';
        for (const sentence of sentences) {
          if (currentChunk.length + sentence.length + 1 <= maxChunkSize) {
            currentChunk += (currentChunk ? ' ' : '') + sentence;
          } else {
            if (currentChunk.trim()) {
              chunks.push(currentChunk.trim());
            }
            currentChunk = sentence;
          }
        }
      } else {
        currentChunk = trimmed;
      }
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  if (overlap > 0 && chunks.length > 1) {
    const overlappedChunks: string[] = [chunks[0]];
    for (let i = 1; i < chunks.length; i++) {
      const prevChunk = chunks[i - 1];
      const overlapText = prevChunk.substring(prevChunk.length - overlap);
      overlappedChunks.push(overlapText + ' ' + chunks[i]);
    }
    return overlappedChunks;
  }

  return chunks;
}

/**
 * Generate a deterministic embedding vector (from rag.ts)
 */
async function generateEmbedding(text: string): Promise<number[]> {
  const dimensions = 384;
  const vector: number[] = [];

  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }

  const seed = Math.abs(hash);
  for (let i = 0; i < dimensions; i++) {
    const x = Math.sin(seed + i * 127.1) * 43758.5453;
    vector.push(x - Math.floor(x));
  }

  const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  return vector.map(v => v / (magnitude || 1));
}

/**
 * Compute cosine similarity (from rag.ts, unexported — replicated)
 */
function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  normA = Math.sqrt(normA);
  normB = Math.sqrt(normB);

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (normA * normB);
}

/**
 * Build a RAG prompt with context (from rag.ts)
 */
function buildPrompt(query: string, context: string[]): string {
  if (context.length === 0) {
    return `You are Kossonou RAG, a helpful AI assistant. Answer the user's question based on your general knowledge.\nIf you don't know the answer, say so honestly. Be concise and informative.\n\nUser question: ${query}`;
  }

  const contextText = context
    .map((c, i) => `[Document ${i + 1}]:\n${c}`)
    .join('\n\n---\n\n');

  return `You are Kossonou RAG, a helpful AI assistant. Answer the user's question based on the provided document context below.\n\nIMPORTANT RULES:\n- Base your answer primarily on the provided context documents\n- If the context doesn't contain enough information, say so honestly\n- Cite which document(s) you used in your answer\n- Be concise but thorough\n- If asked something not related to the documents, still try to be helpful\n\nDOCUMENT CONTEXT:\n${contextText}\n\nUser question: ${query}\n\nAnswer:`;
}

// ============================================================
// Tests
// ============================================================

describe('RAG - Text Chunking', () => {
  test('should split a long text into multiple chunks', () => {
    const longText = 'Paragraph one with some content. '.repeat(50).trim();
    const chunks = chunkText(longText, 200, 0);
    expect(chunks.length).toBeGreaterThan(1);
  });

  test('should return a single chunk for short text', () => {
    const shortText = 'Hello world.';
    const chunks = chunkText(shortText, 500, 0);
    expect(chunks.length).toBe(1);
    expect(chunks[0]).toBe('Hello world.');
  });

  test('should handle empty string', () => {
    const chunks = chunkText('', 500, 0);
    expect(chunks.length).toBe(0);
  });

  test('should split text by paragraph boundaries', () => {
    const text = 'First paragraph.\n\nSecond paragraph.\n\nThird paragraph.';
    const chunks = chunkText(text, 500, 0);
    expect(chunks.length).toBe(1); // All fit within 500 chars
    expect(chunks[0]).toContain('First paragraph');
    expect(chunks[0]).toContain('Second paragraph');
    expect(chunks[0]).toContain('Third paragraph');
  });

  test('should add overlap between chunks when overlap > 0', () => {
    const longText = 'Paragraph one. '.repeat(100).trim() + '\n\n' + 'Paragraph two. '.repeat(100).trim();
    const chunks = chunkText(longText, 200, 50);
    expect(chunks.length).toBeGreaterThan(1);

    // First chunk should NOT have overlap prefix (it's the first)
    // Second chunk should start with the last 50 chars of the first chunk
    // We just check that overlap was applied (chunks should be larger than without overlap)
    const chunksNoOverlap = chunkText(longText, 200, 0);
    expect(chunks[1].length).toBeGreaterThan(chunksNoOverlap[1].length);
  });

  test('should handle text with Windows line endings (CRLF)', () => {
    const text = 'Line one.\r\n\r\nLine two.';
    const chunks = chunkText(text, 500, 0);
    expect(chunks.length).toBe(1);
    expect(chunks[0]).not.toContain('\r');
  });

  test('should handle text with only whitespace', () => {
    const chunks = chunkText('   \n\n  \n\n   ', 500, 0);
    expect(chunks.length).toBe(0);
  });

  test('should split very long paragraph by sentences', () => {
    // Create a single paragraph longer than maxChunkSize with sentence breaks
    const longSentence = 'This is a very long sentence. '.repeat(30).trim();
    const text = longSentence;
    const chunks = chunkText(text, 200, 0);
    expect(chunks.length).toBeGreaterThan(1);
  });

  test('each chunk should not exceed maxChunkSize for sentence-separated text', () => {
    // Create text with sentence breaks so the splitter can work
    const longText = 'This is sentence one. '.repeat(50).trim();
    const chunks = chunkText(longText, 100, 0);
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      // With overlap=0, each chunk should not exceed maxChunkSize
      expect(chunk.length).toBeLessThanOrEqual(100);
    }
  });

  test('should preserve text content across chunking and reassembly', () => {
    const text = 'First paragraph with content.\n\nSecond paragraph here.\n\nThird paragraph end.';
    const chunks = chunkText(text, 500, 0);
    const reassembled = chunks.join(' ');
    expect(reassembled).toContain('First paragraph');
    expect(reassembled).toContain('Second paragraph');
    expect(reassembled).toContain('Third paragraph');
  });

  test('should respect custom maxChunkSize parameter', () => {
    // Create text with sentence breaks for proper splitting
    const text = 'Sentence. '.repeat(200);
    const smallChunks = chunkText(text, 50, 0);
    const largeChunks = chunkText(text, 300, 0);
    expect(smallChunks.length).toBeGreaterThan(largeChunks.length);
  });
});

describe('RAG - Embedding Generation', () => {
  test('should generate a vector of 384 dimensions', async () => {
    const embedding = await generateEmbedding('Hello world');
    expect(embedding.length).toBe(384);
  });

  test('should generate normalized vectors (magnitude ≈ 1)', async () => {
    const embedding = await generateEmbedding('test text for normalization');
    const magnitude = Math.sqrt(embedding.reduce((sum, v) => sum + v * v, 0));
    expect(Math.abs(magnitude - 1)).toBeLessThan(0.001);
  });

  test('same input should produce same embedding (deterministic)', async () => {
    const text = 'consistent test input';
    const emb1 = await generateEmbedding(text);
    const emb2 = await generateEmbedding(text);
    expect(emb1).toEqual(emb2);
  });

  test('different inputs should produce different embeddings', async () => {
    const emb1 = await generateEmbedding('first text');
    const emb2 = await generateEmbedding('completely different text');
    expect(emb1).not.toEqual(emb2);
  });

  test('should handle empty string', async () => {
    const embedding = await generateEmbedding('');
    expect(embedding.length).toBe(384);
    const magnitude = Math.sqrt(embedding.reduce((sum, v) => sum + v * v, 0));
    expect(magnitude).toBeGreaterThanOrEqual(0);
  });

  test('should handle unicode characters', async () => {
    const embedding = await generateEmbedding('Bonjour tout le monde 🌍');
    expect(embedding.length).toBe(384);
  });

  test('all values should be between 0 and 1', async () => {
    const embedding = await generateEmbedding('test bounds');
    for (const v of embedding) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });
});

describe('RAG - Cosine Similarity', () => {
  test('identical vectors should have similarity of 1', () => {
    const vec = [0.5, 0.5, 0.5, 0.5];
    const similarity = cosineSimilarity(vec, vec);
    expect(similarity).toBeCloseTo(1.0, 5);
  });

  test('orthogonal vectors should have similarity close to 0', () => {
    const vec1 = [1, 0, 0, 0];
    const vec2 = [0, 1, 0, 0];
    const similarity = cosineSimilarity(vec1, vec2);
    expect(Math.abs(similarity)).toBeCloseTo(0, 5);
  });

  test('opposite vectors should have similarity of -1', () => {
    const vec1 = [1, 0, 0, 0];
    const vec2 = [-1, 0, 0, 0];
    const similarity = cosineSimilarity(vec1, vec2);
    expect(similarity).toBeCloseTo(-1.0, 5);
  });

  test('vectors of different lengths should return 0', () => {
    const vec1 = [1, 2, 3];
    const vec2 = [1, 2, 3, 4];
    const similarity = cosineSimilarity(vec1, vec2);
    expect(similarity).toBe(0);
  });

  test('zero vectors should return 0', () => {
    const vec1 = [0, 0, 0];
    const vec2 = [1, 2, 3];
    const similarity = cosineSimilarity(vec1, vec2);
    expect(similarity).toBe(0);
  });

  test('similar vectors should have high similarity', () => {
    const vec1 = [0.9, 0.1, 0.3];
    const vec2 = [0.85, 0.15, 0.35];
    const similarity = cosineSimilarity(vec1, vec2);
    expect(similarity).toBeGreaterThan(0.95);
  });

  test('embedding vectors should be comparable', async () => {
    const emb1 = await generateEmbedding('machine learning algorithms');
    const emb2 = await generateEmbedding('machine learning algorithms');
    const emb3 = await generateEmbedding('baking apple pie recipe');

    const simIdentical = cosineSimilarity(emb1, emb2);
    const simDifferent = cosineSimilarity(emb1, emb3);

    expect(simIdentical).toBeCloseTo(1.0, 5);
    // Different texts will have different hashes so similarity might vary
    // but identical texts should always be 1.0
  });

  test('should work with 384-dimensional vectors', async () => {
    const emb1 = await generateEmbedding('test vector one');
    const emb2 = await generateEmbedding('test vector two');
    const similarity = cosineSimilarity(emb1, emb2);
    expect(typeof similarity).toBe('number');
    expect(similarity).toBeGreaterThanOrEqual(-1);
    expect(similarity).toBeLessThanOrEqual(1);
  });
});

describe('RAG - Prompt Building', () => {
  test('should build a prompt without context (general knowledge)', () => {
    const prompt = buildPrompt('What is AI?', []);
    expect(prompt).toContain('Kossonou RAG');
    expect(prompt).toContain('What is AI?');
    expect(prompt).toContain('general knowledge');
    expect(prompt).not.toContain('DOCUMENT CONTEXT');
  });

  test('should build a prompt with single context document', () => {
    const context = ['This is the content of document one about AI.'];
    const prompt = buildPrompt('Explain AI', context);
    expect(prompt).toContain('DOCUMENT CONTEXT');
    expect(prompt).toContain('[Document 1]:');
    expect(prompt).toContain('This is the content of document one about AI.');
    expect(prompt).toContain('Explain AI');
  });

  test('should build a prompt with multiple context documents', () => {
    const context = ['First document content.', 'Second document content.', 'Third document content.'];
    const prompt = buildPrompt('Summarize', context);
    expect(prompt).toContain('[Document 1]:');
    expect(prompt).toContain('[Document 2]:');
    expect(prompt).toContain('[Document 3]:');
    expect(prompt).toContain('First document content.');
    expect(prompt).toContain('Second document content.');
    expect(prompt).toContain('Third document content.');
  });

  test('should include IMPORTANT RULES in prompt with context', () => {
    const prompt = buildPrompt('test', ['context']);
    expect(prompt).toContain('IMPORTANT RULES');
    expect(prompt).toContain('Cite which document');
    expect(prompt).toContain('honestly');
  });

  test('should handle empty query string', () => {
    const prompt = buildPrompt('', ['some context']);
    expect(prompt).toContain('DOCUMENT CONTEXT');
    expect(prompt).toContain('some context');
  });

  test('should handle special characters in query and context', () => {
    const prompt = buildPrompt('What is "RAG" & how does it work?', ['Use <tags> for $100 & more']);
    expect(prompt).toContain('What is "RAG" & how does it work?');
    expect(prompt).toContain('Use <tags> for $100 & more');
  });

  test('should separate documents with separator', () => {
    const context = ['Doc 1', 'Doc 2'];
    const prompt = buildPrompt('test', context);
    expect(prompt).toContain('---');
  });

  test('should always end with "Answer:" label', () => {
    const prompt = buildPrompt('test', ['context']);
    expect(prompt.endsWith('Answer:')).toBe(true);
  });
});
