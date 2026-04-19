import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔧 Setting up pgvector extension and vector column...\n');

  // Enable the pgvector extension
  await prisma.$executeRawUnsafe(`CREATE EXTENSION IF NOT EXISTS vector;`);
  console.log('   ✅ pgvector extension enabled');

  // Add the embedding column (1024 dims for BAAI/bge-m3-unsupervised)
  await prisma.$executeRawUnsafe(`
    ALTER TABLE document_chunks 
    ADD COLUMN IF NOT EXISTS embedding vector(1024);
  `);
  console.log('   ✅ embedding column (vector(1024)) added to document_chunks');

  // Create the IVFFlat index for fast cosine similarity search
  // We use a small list count since we'll have a modest number of chunks
  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS idx_document_chunks_embedding 
    ON document_chunks 
    USING hnsw (embedding vector_cosine_ops);
  `);
  console.log('   ✅ HNSW index created for fast cosine similarity search');

  console.log('\n🎉 pgvector setup complete!\n');
}

main()
  .catch((e) => {
    console.error('❌ pgvector setup failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
