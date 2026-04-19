import { prisma } from '../db';
import { embedQuery } from '../services/embeddings';
import { config } from '../config';
import type { AgentStateType } from '../state';
import type { VectorSearchResult } from '../types';

interface RawVectorRow {
  id: string;
  document: string;
  content: string;
  metadata: Record<string, any> | null;
  similarity: number;
}

export async function vectorSearch(state: AgentStateType): Promise<Partial<AgentStateType>> {
  try {
    // Generate embedding for the user's query
    const queryEmbedding = await embedQuery(state.userMessage);
    const vectorStr = `[${queryEmbedding.join(',')}]`;

    // Build metadata filter based on detected language
    // If Arabic, prefer Arabic/bilingual docs. If English, prefer English/bilingual.
    const languageFilter = state.language === 'ar'
      ? `AND (metadata->>'language' IN ('ar', 'bilingual'))`
      : `AND (metadata->>'language' IN ('en', 'bilingual'))`;

    const results = await prisma.$queryRawUnsafe<RawVectorRow[]>(
      `SELECT id, document, content, metadata,
              1 - (embedding <=> $1::vector) AS similarity
       FROM document_chunks
       WHERE embedding IS NOT NULL
       ${languageFilter}
       ORDER BY embedding <=> $1::vector
       LIMIT $2`,
      vectorStr,
      config.vectorTopK
    );

    const vectorResults: VectorSearchResult[] = results
      .filter((r) => r.similarity >= config.vectorSimilarityThreshold)
      .map((r) => ({
        id: r.id,
        document: r.document,
        content: r.content,
        metadata: r.metadata || {},
        similarity: r.similarity,
      }));

    console.log(`  [VectorSearch] Found ${vectorResults.length} relevant chunks (threshold: ${config.vectorSimilarityThreshold})`);

    return { vectorResults };
  } catch (error: any) {
    console.error(`  [VectorSearch] Error: ${error.message}`);
    return { vectorResults: [] };
  }
}
