/**
 * RAG Document Ingestion Script for AtSpaces
 * 
 * This script:
 * 1. Reads all PDF and DOCX files from the docs/ folder
 * 2. Extracts text from each document
 * 3. Splits text into chunks using LangChain's RecursiveCharacterTextSplitter
 * 4. Generates embeddings using BAAI/bge-m3-unsupervised via HuggingFace Inference API
 * 5. Inserts chunks + embeddings into the document_chunks table (pgvector)
 */

import { PrismaClient } from '@prisma/client';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { HfInference } from '@huggingface/inference';
import * as fs from 'fs';
import * as path from 'path';

// PDF and DOCX parsers (CommonJS modules)
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pdfParse = require('pdf-parse');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const mammoth = require('mammoth');

const prisma = new PrismaClient();

// ============================================================
// CONFIGURATION
// ============================================================
const DOCS_DIR = path.join(__dirname, '..', 'docs');
const EMBEDDING_MODEL = 'BAAI/bge-m3-unsupervised';
const CHUNK_SIZE = 500;       // ~500 characters per chunk
const CHUNK_OVERLAP = 100;    // 100 character overlap between chunks
const BATCH_SIZE = 5;         // Process 5 chunks at a time to avoid rate limits

// Document metadata mapping: tells the RAG who each document is for
const DOCUMENT_METADATA: Record<string, { audience: string; language: string; category: string }> = {
  'vendor_agreement_english': { audience: 'vendor', language: 'en', category: 'legal' },
  'vendor_agreement_arabic': { audience: 'vendor', language: 'ar', category: 'legal' },
  'standardization_guidelines': { audience: 'vendor', language: 'en', category: 'operations' },
  'Meeting_Room_Checklist': { audience: 'vendor', language: 'en', category: 'operations' },
  'Q_A': { audience: 'all', language: 'bilingual', category: 'faq' },
  'سياسة_الخصوصية': { audience: 'all', language: 'bilingual', category: 'legal' },
  'شروط_وأحكام': { audience: 'all', language: 'bilingual', category: 'legal' },
  'من_نحن': { audience: 'all', language: 'bilingual', category: 'info' },
  'Gmail_-_Booking_Confirmation': { audience: 'customer', language: 'en', category: 'template' },
  'INVOICE': { audience: 'customer', language: 'en', category: 'template' },
};

// ============================================================
// TEXT EXTRACTION
// ============================================================

async function extractTextFromPDF(filePath: string): Promise<string> {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdfParse(dataBuffer);
  return data.text;
}

async function extractTextFromDOCX(filePath: string): Promise<string> {
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value;
}

async function extractText(filePath: string): Promise<string> {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.pdf') {
    return extractTextFromPDF(filePath);
  } else if (ext === '.docx') {
    return extractTextFromDOCX(filePath);
  }
  throw new Error(`Unsupported file type: ${ext}`);
}

// ============================================================
// METADATA MATCHING
// ============================================================

function getDocumentMetadata(filename: string): { audience: string; language: string; category: string } {
  // Try to match the filename against known metadata keys
  for (const [key, meta] of Object.entries(DOCUMENT_METADATA)) {
    if (filename.includes(key)) {
      return meta;
    }
  }
  // Default metadata for unmatched documents
  return { audience: 'all', language: 'en', category: 'general' };
}

function getCleanDocumentName(filename: string): string {
  // Remove file extension and clean up the name
  return path.basename(filename, path.extname(filename))
    .replace(/_/g, ' ')
    .replace(/  +/g, ' ')
    .trim();
}

// ============================================================
// EMBEDDING GENERATION
// ============================================================

async function generateEmbeddings(
  hf: HfInference,
  texts: string[]
): Promise<number[][]> {
  const results: number[][] = [];

  for (const text of texts) {
    try {
      // Call HuggingFace Inference API for feature extraction
      const response = await hf.featureExtraction({
        model: EMBEDDING_MODEL,
        inputs: text,
      });

      // The response is a nested array; we need the first element
      const embedding = Array.isArray(response[0])
        ? (response as number[][])[ 0]
        : (response as number[]);

      results.push(embedding);
    } catch (error: any) {
      console.error(`   ⚠️  Embedding error for chunk: ${error.message}`);
      // Push a zero vector as fallback (will be re-embedded later)
      results.push(new Array(1024).fill(0));
    }
  }

  return results;
}

// ============================================================
// MAIN INGESTION PIPELINE
// ============================================================

async function main() {
  console.log('═══════════════════════════════════════════════');
  console.log('📄 AtSpaces RAG Document Ingestion Pipeline');
  console.log('═══════════════════════════════════════════════\n');

  // Validate HuggingFace API key
  const apiKey = process.env.HUGGINGFACE_API_KEY;
  if (!apiKey || apiKey === 'your_huggingface_api_key_here') {
    console.error('❌ ERROR: Please set your HUGGINGFACE_API_KEY in the .env file');
    console.error('   Get your free API key at: https://huggingface.co/settings/tokens');
    process.exit(1);
  }

  const hf = new HfInference(apiKey);

  // Initialize the text splitter
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: CHUNK_SIZE,
    chunkOverlap: CHUNK_OVERLAP,
    separators: ['\n\n', '\n', '. ', '، ', ' ', ''],  // Include Arabic comma separator
  });

  // Get all files from docs directory
  const files = fs.readdirSync(DOCS_DIR).filter((f) => {
    const ext = path.extname(f).toLowerCase();
    return ext === '.pdf' || ext === '.docx';
  });

  console.log(`📂 Found ${files.length} documents in docs/\n`);

  // Clear existing document chunks
  await prisma.$executeRawUnsafe('DELETE FROM document_chunks');
  console.log('🗑️  Cleared existing document chunks\n');

  let totalChunks = 0;
  let totalEmbedded = 0;

  for (const file of files) {
    const filePath = path.join(DOCS_DIR, file);
    const docName = getCleanDocumentName(file);
    const metadata = getDocumentMetadata(file);

    console.log(`📄 Processing: ${docName}`);
    console.log(`   Audience: ${metadata.audience} | Language: ${metadata.language} | Category: ${metadata.category}`);

    // Step 1: Extract text
    let text: string;
    try {
      text = await extractText(filePath);
      if (!text || text.trim().length === 0) {
        console.log(`   ⚠️  No text extracted, skipping\n`);
        continue;
      }
      console.log(`   ✅ Extracted ${text.length} characters`);
    } catch (error: any) {
      console.log(`   ❌ Extraction failed: ${error.message}\n`);
      continue;
    }

    // Step 2: Split into chunks
    const chunks = await splitter.splitText(text);
    console.log(`   ✅ Split into ${chunks.length} chunks`);
    totalChunks += chunks.length;

    // Step 3: Embed and insert in batches
    for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
      const batch = chunks.slice(i, i + BATCH_SIZE);
      const batchNum = Math.floor(i / BATCH_SIZE) + 1;
      const totalBatches = Math.ceil(chunks.length / BATCH_SIZE);

      process.stdout.write(`   🧠 Embedding batch ${batchNum}/${totalBatches}...`);

      // Generate embeddings for this batch
      const embeddings = await generateEmbeddings(hf, batch);

      // Insert each chunk + embedding into the database
      for (let j = 0; j < batch.length; j++) {
        const chunkContent = batch[j];
        const embedding = embeddings[j];
        const vectorStr = `[${embedding.join(',')}]`;

        await prisma.$executeRawUnsafe(
          `INSERT INTO document_chunks (id, document, content, metadata, created_at, embedding)
           VALUES (gen_random_uuid(), $1, $2, $3::jsonb, NOW(), $4::vector)`,
          docName,
          chunkContent,
          JSON.stringify({
            ...metadata,
            chunk_index: i + j,
            total_chunks: chunks.length,
            source_file: file,
          }),
          vectorStr
        );

        totalEmbedded++;
      }

      console.log(' ✅');

      // Small delay between batches to respect rate limits
      if (i + BATCH_SIZE < chunks.length) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    console.log(`   ✅ Inserted ${chunks.length} chunks into database\n`);
  }

  // ============================================================
  // VERIFICATION
  // ============================================================
  console.log('═══════════════════════════════════════════════');
  console.log('🔍 Verifying ingestion...\n');

  const result = await prisma.$queryRawUnsafe<{ count: bigint }[]>(
    'SELECT COUNT(*) as count FROM document_chunks'
  );
  const dbCount = Number(result[0].count);

  const docGroups = await prisma.$queryRawUnsafe<{ document: string; count: bigint }[]>(
    'SELECT document, COUNT(*) as count FROM document_chunks GROUP BY document ORDER BY document'
  );

  console.log('📊 Documents stored in database:\n');
  console.log('   Document                                    | Chunks');
  console.log('   ────────────────────────────────────────────┼───────');
  for (const group of docGroups) {
    const name = group.document.padEnd(44);
    console.log(`   ${name}| ${Number(group.count)}`);
  }

  const hasEmbeddings = await prisma.$queryRawUnsafe<{ count: bigint }[]>(
    'SELECT COUNT(*) as count FROM document_chunks WHERE embedding IS NOT NULL'
  );

  console.log(`\n═══════════════════════════════════════════════`);
  console.log(`🎉 RAG Document Ingestion Complete!`);
  console.log(`═══════════════════════════════════════════════`);
  console.log(`
  📊 Final Summary:
    • Files processed:    ${files.length}
    • Total chunks:       ${totalChunks}
    • Chunks embedded:    ${totalEmbedded}
    • Chunks in database: ${dbCount}
    • With embeddings:    ${Number(hasEmbeddings[0].count)}
  `);
}

main()
  .catch((e) => {
    console.error('❌ Ingestion failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
