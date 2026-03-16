/**
 * Service de recherche dans la mémoire documentaire.
 *
 * Utilise PostgreSQL full-text search (tsvector/tsquery) pour trouver
 * les chunks pertinents, puis les agrège par document source.
 */

import { prisma } from '@/lib/auth/prisma';
import { Prisma } from '@prisma/client';

export interface MemorySearchResult {
  documentId: string;
  sourceType: string;
  sourceId: string;
  title: string;
  summary: string | null;
  date: string | null;
  relevance: number;
  chunks: Array<{
    content: string;
    section: string | null;
    rank: number;
  }>;
}

/**
 * Recherche dans toute la mémoire documentaire.
 *
 * @param query - La question ou les mots-clés de l'utilisateur
 * @param maxResults - Nombre max de documents à retourner (défaut: 5)
 * @param maxChunksPerDoc - Nombre max de chunks par document (défaut: 3)
 */
export async function searchMemory(
  query: string,
  maxResults: number = 5,
  maxChunksPerDoc: number = 3,
): Promise<MemorySearchResult[]> {
  if (!query.trim()) return [];

  // Build tsquery from the user's query
  // Convert natural language to tsquery: split words, join with &
  const tsQuery = buildTsQuery(query);

  if (!tsQuery) return [];

  try {
    // Search chunks using full-text search
    const limit = maxResults * maxChunksPerDoc * 2;
    const chunks = await prisma.$queryRaw<Array<{
      id: string;
      content: string;
      section: string | null;
      memoryDocumentId: string;
      sourceType: string;
      sourceId: string;
      rank: number;
    }>>(
      Prisma.sql`SELECT
        mc.id,
        mc.content,
        mc.section,
        mc."memoryDocumentId",
        mc."sourceType"::text,
        mc."sourceId",
        ts_rank_cd(mc.search_vector, to_tsquery('french', ${tsQuery})) as rank
      FROM "MemoryChunk" mc
      WHERE mc.search_vector @@ to_tsquery('french', ${tsQuery})
      ORDER BY rank DESC
      LIMIT ${limit}`,
    );

    if (chunks.length === 0) {
      // Fallback: try a simpler LIKE search if tsquery finds nothing
      return await fallbackSearch(query, maxResults, maxChunksPerDoc);
    }

    // Group chunks by document
    const docMap = new Map<string, {
      documentId: string;
      sourceType: string;
      sourceId: string;
      chunks: Array<{ content: string; section: string | null; rank: number }>;
      maxRank: number;
    }>();

    for (const chunk of chunks) {
      const existing = docMap.get(chunk.memoryDocumentId);
      if (existing) {
        if (existing.chunks.length < maxChunksPerDoc) {
          existing.chunks.push({
            content: chunk.content,
            section: chunk.section,
            rank: chunk.rank,
          });
        }
        existing.maxRank = Math.max(existing.maxRank, chunk.rank);
      } else {
        docMap.set(chunk.memoryDocumentId, {
          documentId: chunk.memoryDocumentId,
          sourceType: chunk.sourceType,
          sourceId: chunk.sourceId,
          chunks: [{
            content: chunk.content,
            section: chunk.section,
            rank: chunk.rank,
          }],
          maxRank: chunk.rank,
        });
      }
    }

    // Fetch document metadata
    const docIds = Array.from(docMap.keys()).slice(0, maxResults);
    const docs = await prisma.memoryDocument.findMany({
      where: { id: { in: docIds } },
    });

    const docMetaMap = new Map(docs.map((d) => [d.id, d]));

    // Build results sorted by relevance
    const results: MemorySearchResult[] = [];
    for (const [docId, data] of docMap) {
      if (results.length >= maxResults) break;
      const meta = docMetaMap.get(docId);
      if (!meta) continue;

      results.push({
        documentId: docId,
        sourceType: data.sourceType,
        sourceId: data.sourceId,
        title: meta.title,
        summary: meta.summary,
        date: meta.date?.toISOString().split('T')[0] || null,
        relevance: data.maxRank,
        chunks: data.chunks,
      });
    }

    // Sort by relevance
    results.sort((a, b) => b.relevance - a.relevance);

    return results;
  } catch (err) {
    console.error('[Memory Search] Full-text search error:', err);
    // Fallback to simpler search
    return await fallbackSearch(query, maxResults, maxChunksPerDoc);
  }
}

/**
 * Fallback search using ILIKE when tsquery fails or returns nothing.
 */
async function fallbackSearch(
  query: string,
  maxResults: number,
  maxChunksPerDoc: number,
): Promise<MemorySearchResult[]> {
  const searchTerms = query.split(/\s+/).filter((w) => w.length > 2);
  if (searchTerms.length === 0) return [];

  // Build ILIKE conditions
  const likePattern = `%${searchTerms.join('%')}%`;

  const chunks = await prisma.memoryChunk.findMany({
    where: {
      content: {
        contains: searchTerms[0],
        mode: 'insensitive',
      },
    },
    include: {
      memoryDocument: true,
    },
    take: maxResults * maxChunksPerDoc,
    orderBy: { createdAt: 'desc' },
  });

  // Group by document
  const docMap = new Map<string, MemorySearchResult>();

  for (const chunk of chunks) {
    const existing = docMap.get(chunk.memoryDocumentId);
    if (existing) {
      if (existing.chunks.length < maxChunksPerDoc) {
        existing.chunks.push({
          content: chunk.content,
          section: chunk.section,
          rank: 1,
        });
      }
    } else {
      docMap.set(chunk.memoryDocumentId, {
        documentId: chunk.memoryDocumentId,
        sourceType: chunk.sourceType,
        sourceId: chunk.sourceId,
        title: chunk.memoryDocument.title,
        summary: chunk.memoryDocument.summary,
        date: chunk.memoryDocument.date?.toISOString().split('T')[0] || null,
        relevance: 1,
        chunks: [{
          content: chunk.content,
          section: chunk.section,
          rank: 1,
        }],
      });
    }
  }

  return Array.from(docMap.values()).slice(0, maxResults);
}

/**
 * Retourne des statistiques sur la mémoire indexée.
 */
export async function getMemoryStats(): Promise<{
  totalDocuments: number;
  totalChunks: number;
  byType: Record<string, number>;
}> {
  const [totalDocuments, totalChunks, byType] = await Promise.all([
    prisma.memoryDocument.count(),
    prisma.memoryChunk.count(),
    prisma.memoryDocument.groupBy({
      by: ['sourceType'],
      _count: true,
    }),
  ]);

  const typeMap: Record<string, number> = {};
  for (const group of byType) {
    typeMap[group.sourceType] = group._count;
  }

  return { totalDocuments, totalChunks, byType: typeMap };
}

// ─── Helpers ─────────────────────────────────────────────

/**
 * Converts a natural language query to a PostgreSQL tsquery string.
 * "réunion du 12 mars budget" → "réunion & mars & budget"
 *
 * Filters out stop words and very short words.
 */
function buildTsQuery(query: string): string {
  const STOP_WORDS = new Set([
    'le', 'la', 'les', 'de', 'du', 'des', 'un', 'une', 'et', 'ou', 'en',
    'à', 'au', 'aux', 'ce', 'se', 'que', 'qui', 'quoi', 'est', 'sont',
    'dans', 'sur', 'par', 'pour', 'avec', 'sans', 'pas', 'ne', 'nous',
    'vous', 'ils', 'elles', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes',
    'son', 'sa', 'ses', 'notre', 'votre', 'leur', 'leurs', 'dit',
    'a', 'ai', 'as', 'ont', 'été', 'être', 'avoir', 'fait', 'faire',
    'the', 'is', 'are', 'was', 'were', 'of', 'in', 'to', 'and', 'or',
    'que', 'quel', 'quelle', 'quelles', 'quels', 'comment', 'quand',
    'où', 'lors', 'quel', 'cette', 'ces', 'il', 'elle',
  ]);

  const words = query
    .toLowerCase()
    .replace(/['']/g, "'")
    .replace(/[^\wàâäéèêëïîôùûüÿçœæ'-]/gi, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

  if (words.length === 0) return '';

  // Use & (AND) between words, with :* for prefix matching
  return words.map((w) => `${w}:*`).join(' & ');
}
