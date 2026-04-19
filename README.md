# AtSpaces Hybrid RAG System

A Hybrid RAG (Retrieval-Augmented Generation) system for the AtSpaces coworking space booking platform.  
Built with **PostgreSQL + pgvector**, **LangChain**, **LangGraph**, and **HuggingFace** models.

---

## 🚀 Easy Setup for Collaborators

If you are cloning this repo for the first time, follow these steps to get your local database, pgvector embeddings, and project structure running in 2 minutes.

### 📋 Prerequisites
- **Node.js** (v18 or higher)
- **Docker Desktop** (running)

### 🛠️ Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the Database:**
   Use Docker to spin up the PostgreSQL database with the pgvector extension pre-installed.
   ```bash
   docker-compose up -d
   ```

3. **Configure Environment:**
   Create a `.env` file (copying from the template below) and add your `HUGGINGFACE_API_KEY`.
   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/atspaces"
   HUGGINGFACE_API_KEY="your_api_key_here"
   ```

4. **Initialize & Seed everything (The "Structure" + "Data"):**
   Run this single command to create the tables, enable pgvector, seed the business data, and embed the RAG documents.
   ```bash
   npm run db:setup
   ```

---

## 🛠️ Project Architecture

| Component | Technology |
|-----------|-----------|
| **Database** | PostgreSQL + pgvector |
| **ORM** | Prisma |
| **Embeddings** | BAAI/bge-m3-unsupervised (1024 dims) |
| **Generation** | Jais / Qwen (Bilingual Arabic/English) |
| **Logic** | LangChain + LangGraph |

## 📂 Folder Structure

```
├── docs/                 # Source RAG documents (PDFs, DOCX)
├── prisma/
│   ├── schema.prisma     # Database models
│   ├── seed.ts           # Business logic seeder (Users, Branches, etc.)
│   ├── seed-docs.ts      # RAG embedding ingestion script
│   └── setup-pgvector.ts # pgvector initialization script
├── .env                  # Environment Variables
├── docker-compose.yml    # Database container config
├── package.json
└── tsconfig.json
```
