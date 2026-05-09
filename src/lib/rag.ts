import { db } from '@/lib/db';

// Chunking configuration
const MAX_CHUNK_SIZE = 500;
const CHUNK_OVERLAP = 50;

/**
 * Split text into chunks by paragraphs with overlap
 */
export function chunkText(text: string, maxChunkSize: number = MAX_CHUNK_SIZE, overlap: number = CHUNK_OVERLAP): string[] {
  // Clean up the text
  const cleaned = text.replace(/\r\n/g, '\n').trim();
  
  // Split by paragraphs
  const paragraphs = cleaned.split(/\n\n+/).filter(p => p.trim().length > 0);
  
  const chunks: string[] = [];
  let currentChunk = '';

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    
    if (!trimmed) continue;

    if (currentChunk.length + trimmed.length + 2 <= maxChunkSize) {
      // Add paragraph to current chunk
      if (currentChunk) {
        currentChunk += '\n\n' + trimmed;
      } else {
        currentChunk = trimmed;
      }
    } else {
      // Save current chunk if it has content
      if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
      }
      
      // If paragraph itself is larger than max, split it by sentences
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

  // Don't forget the last chunk
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  // Add overlap to chunks (for context continuity)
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
 * Generate a mock embedding vector (placeholder until real embedding service)
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  // Generate a deterministic but pseudo-random vector based on text content
  const dimensions = 384;
  const vector: number[] = [];
  
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  
  const seed = Math.abs(hash);
  for (let i = 0; i < dimensions; i++) {
    // Simple pseudo-random based on seed
    const x = Math.sin(seed + i * 127.1) * 43758.5453;
    vector.push(x - Math.floor(x));
  }
  
  // Normalize
  const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  return vector.map(v => v / (magnitude || 1));
}

/**
 * Process a document: split into chunks and store embeddings
 */
export async function processDocument(content: string, documentId: string): Promise<number> {
  const chunks = chunkText(content);
  let chunkCount = 0;

  for (let i = 0; i < chunks.length; i++) {
    const embedding = await generateEmbedding(chunks[i]);
    
    await db.documentChunk.create({
      data: {
        documentId,
        content: chunks[i],
        chunkIndex: i,
        embedding: JSON.stringify(embedding),
        metadata: JSON.stringify({
          charCount: chunks[i].length,
          chunkIndex: i,
          totalChunks: chunks.length,
        }),
      },
    });
    chunkCount++;
  }

  return chunkCount;
}

/**
 * Compute cosine similarity between two vectors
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
 * Semantic search across document chunks in a workspace
 */
export async function semanticSearch(
  query: string,
  workspaceId: string,
  topK: number = 5
): Promise<{ content: string; documentId: string; score: number; metadata?: Record<string, unknown> }[]> {
  // Get all indexed chunks for the workspace
  const chunks = await db.documentChunk.findMany({
    where: {
      document: {
        workspaceId,
        status: 'indexed',
      },
      embedding: { not: null },
    },
    select: {
      id: true,
      content: true,
      embedding: true,
      documentId: true,
      metadata: true,
    },
  });

  if (chunks.length === 0) return [];

  // Generate query embedding
  const queryEmbedding = await generateEmbedding(query);

  // Score all chunks
  const scored = chunks
    .filter(chunk => chunk.embedding)
    .map(chunk => {
      const chunkEmbedding = JSON.parse(chunk.embedding as string) as number[];
      const score = cosineSimilarity(queryEmbedding, chunkEmbedding);
      return {
        content: chunk.content,
        documentId: chunk.documentId,
        score,
        metadata: chunk.metadata ? JSON.parse(chunk.metadata) as Record<string, unknown> : undefined,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  return scored;
}

/**
 * Build a RAG prompt with context from documents
 */
export function buildPrompt(query: string, context: string[]): string {
  if (context.length === 0) {
    return `You are Kossonou RAG, a helpful AI assistant. Answer the user's question based on your general knowledge.
If you don't know the answer, say so honestly. Be concise and informative.

User question: ${query}`;
  }

  const contextText = context
    .map((c, i) => `[Document ${i + 1}]:\n${c}`)
    .join('\n\n---\n\n');

  return `You are Kossonou RAG, a helpful AI assistant. Answer the user's question based on the provided document context below.

IMPORTANT RULES:
- Base your answer primarily on the provided context documents
- If the context doesn't contain enough information, say so honestly
- Cite which document(s) you used in your answer
- Be concise but thorough
- If asked something not related to the documents, still try to be helpful

DOCUMENT CONTEXT:
${contextText}

User question: ${query}

Answer:`;
}

/**
 * Simple keyword-based search fallback
 */
export async function keywordSearch(
  query: string,
  workspaceId: string,
  topK: number = 5
): Promise<{ content: string; documentId: string; score: number }[]> {
  const queryTerms = query.toLowerCase().split(/\s+/).filter(t => t.length > 2);
  
  const chunks = await db.documentChunk.findMany({
    where: {
      document: {
        workspaceId,
        status: 'indexed',
      },
    },
    select: {
      id: true,
      content: true,
      documentId: true,
    },
  });

  if (chunks.length === 0) return [];

  const scored = chunks.map(chunk => {
    const content = chunk.content.toLowerCase();
    let matchCount = 0;
    for (const term of queryTerms) {
      if (content.includes(term)) {
        matchCount++;
      }
    }
    const score = queryTerms.length > 0 ? matchCount / queryTerms.length : 0;
    return {
      content: chunk.content,
      documentId: chunk.documentId,
      score,
    };
  }).filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, topK);

  return scored;
}
