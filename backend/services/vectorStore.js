import crypto from 'crypto';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import QuestionChunk from '../models/QuestionChunk.js';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const EMBEDDING_MODEL = 'gemini-embedding-001';
const VECTOR_INDEX_NAME = process.env.MONGO_VECTOR_INDEX || 'question_vector_index';

/**
 * Compute cosine similarity between two numeric vectors.
 */
function cosineSimilarity(vecA, vecB) {
  if (!Array.isArray(vecA) || !Array.isArray(vecB) || vecA.length === 0 || vecA.length !== vecB.length) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

/**
 * Generate an embedding vector using Gemini embedding model.
 */
export async function embedText(text) {
  const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
  const result = await model.embedContent(text);
  return result.embedding.values;
}

/**
 * Split a question object (including multi-file codebases) into semantic chunks
 * so large problems can be indexed and retrieved selectively via MongoDB Vector Search.
 */
export function chunkQuestionData(question, rawContext = '') {
  const chunks = [];
  const MAX_CHUNK_CHARS = 750;
  const OVERLAP_CHARS = 120;

  const pushSplitChunks = (sourceFile, text) => {
    if (!text || !text.trim()) return;
    const normalized = text.trim();
    if (normalized.length <= MAX_CHUNK_CHARS) {
      chunks.push({ sourceFile, content: normalized });
      return;
    }

    // Split along line boundaries when possible so code stays readable
    const lines = normalized.split('\n');
    let current = '';
    for (const line of lines) {
      if ((current + '\n' + line).length > MAX_CHUNK_CHARS && current.length > 0) {
        chunks.push({ sourceFile, content: current.trim() });
        const tail = current.slice(-OVERLAP_CHARS);
        current = tail + '\n' + line;
      } else {
        current = current ? `${current}\n${line}` : line;
      }
    }
    if (current.trim()) {
      chunks.push({ sourceFile, content: current.trim() });
    }
  };

  if (question) {
    const overviewParts = [
      `Title: ${question.title}`,
      `Type: ${question.type || 'ui-generation'} | Difficulty: ${question.difficulty}`,
      `Description: ${question.description}`,
    ];
    if (question.expectedBehavior) overviewParts.push(`Expected Behavior: ${question.expectedBehavior}`);
    if (question.scalingScenario) overviewParts.push(`Scaling Scenario: ${question.scalingScenario}`);
    if (question.functionSpec) overviewParts.push(`Specification:\n${question.functionSpec}`);
    if (question.requirements?.length) {
      overviewParts.push(`Requirements:\n${question.requirements.map((r, i) => `${i + 1}. ${r}`).join('\n')}`);
    }
    pushSplitChunks('problem-spec.md', overviewParts.join('\n\n'));

    const codeMaps = [
      question.buggyCode,
      question.slowCode,
      question.reviewCode,
      question.prototypeCode,
    ];
    for (const codeMap of codeMaps) {
      if (codeMap && typeof codeMap === 'object') {
        for (const [filename, code] of Object.entries(codeMap)) {
          pushSplitChunks(filename, `// File: ${filename}\n${code}`);
        }
      }
    }

    if (question.functionCode) {
      pushSplitChunks('implementation.js', `// File: implementation.js\n${question.functionCode}`);
    }
  } else if (rawContext) {
    pushSplitChunks('context.txt', rawContext);
  }

  return chunks.map((c, idx) => ({
    chunkIndex: idx,
    sourceFile: c.sourceFile,
    content: c.content,
    tokenEstimate: Math.ceil(c.content.length / 4),
  }));
}

/**
 * Ensure a question's chunks are embedded and stored in MongoDB QuestionChunk collection.
 * Uses contentHash so unchanged questions are never re-embedded unnecessarily.
 */
export async function ensureQuestionIndexed(questionId, question, rawContext = '', onProgress = null) {
  const numericId = Number(questionId) || 0;
  const rawChunks = chunkQuestionData(question, rawContext);
  if (rawChunks.length === 0) {
    return { indexedCount: 0, reusedCache: true, totalChunks: 0 };
  }

  const hashInput = JSON.stringify(rawChunks.map((c) => `${c.sourceFile}:${c.content}`));
  const contentHash = crypto.createHash('sha256').update(hashInput).digest('hex').slice(0, 24);

  const existing = await QuestionChunk.find({ questionId: numericId, contentHash })
    .select('chunkIndex sourceFile tokenEstimate')
    .lean();

  if (existing.length === rawChunks.length) {
    if (onProgress) {
      onProgress(`Loaded ${existing.length} cached vector chunks from MongoDB (hash ${contentHash.slice(0, 8)}).`);
    }
    return { indexedCount: 0, reusedCache: true, totalChunks: existing.length };
  }

  if (onProgress) {
    onProgress(`Chunking & embedding ${rawChunks.length} segments into MongoDB Vector Store...`);
  }

  await QuestionChunk.deleteMany({ questionId: numericId });

  const docs = new Array(rawChunks.length);
  const CONCURRENCY = 5;
  for (let i = 0; i < rawChunks.length; i += CONCURRENCY) {
    const batch = rawChunks.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (chunk, offset) => {
        const idx = i + offset;
        const embedding = await embedText(`[${chunk.sourceFile}]\n${chunk.content}`);
        docs[idx] = {
          questionId: numericId,
          chunkIndex: chunk.chunkIndex,
          sourceFile: chunk.sourceFile,
          content: chunk.content,
          contentHash,
          tokenEstimate: chunk.tokenEstimate,
          embedding,
        };
      })
    );
  }

  await QuestionChunk.insertMany(docs);
  return { indexedCount: docs.length, reusedCache: false, totalChunks: docs.length };
}

/**
 * Search MongoDB QuestionChunk collection using Atlas $vectorSearch,
 * with automatic cosine-similarity fallback when an Atlas Search index is not configured.
 */
export async function searchQuestionVectors(questionId, queries = [], topK = 6) {
  const numericId = Number(questionId) || 0;
  const combinedQuery = (Array.isArray(queries) ? queries.filter(Boolean).join('\n') : String(queries || '')).trim();
  if (!combinedQuery) {
    const fallback = await QuestionChunk.find({ questionId: numericId })
      .sort({ chunkIndex: 1 })
      .limit(topK)
      .select('chunkIndex sourceFile content tokenEstimate')
      .lean();
    return {
      method: 'sequential_scan',
      chunks: fallback.map((c) => ({ ...c, score: 1 })),
    };
  }

  const queryVector = await embedText(combinedQuery);

  // Try native MongoDB Atlas $vectorSearch pipeline first
  try {
    const results = await QuestionChunk.aggregate([
      {
        $vectorSearch: {
          index: VECTOR_INDEX_NAME,
          path: 'embedding',
          queryVector,
          numCandidates: Math.max(topK * 4, 24),
          limit: topK,
          filter: { questionId: numericId },
        },
      },
      {
        $project: {
          _id: 0,
          chunkIndex: 1,
          sourceFile: 1,
          content: 1,
          tokenEstimate: 1,
          score: { $meta: 'vectorSearchScore' },
        },
      },
    ]);

    if (results && results.length > 0) {
      return { method: 'mongodb_atlas_vector_search', chunks: results };
    }
  } catch {
    // Atlas $vectorSearch index may not exist on free/local clusters; fall back seamlessly.
  }

  // Fallback: score persisted MongoDB embeddings via cosine similarity
  const storedChunks = await QuestionChunk.find({ questionId: numericId })
    .select('chunkIndex sourceFile content tokenEstimate embedding')
    .lean();

  const scored = storedChunks
    .map((chunk) => ({
      chunkIndex: chunk.chunkIndex,
      sourceFile: chunk.sourceFile,
      content: chunk.content,
      tokenEstimate: chunk.tokenEstimate,
      score: Number(cosineSimilarity(queryVector, chunk.embedding).toFixed(4)),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  return { method: 'mongodb_cosine_vector_search', chunks: scored };
}
