import 'dotenv/config';

export const config = {
  // Embedding model (must match seed-docs.ts)
  embeddingModel: 'BAAI/bge-m3-unsupervised',
  embeddingDimensions: 1024,

  // LLM for text generation (bilingual AR/EN)
  llmModel: 'Qwen/Qwen2.5-72B-Instruct',
  llmFallbackModel: 'Qwen/Qwen2.5-7B-Instruct',
  llmMaxTokens: 1024,
  llmTemperature: 0.7,

  // Vector search settings
  vectorTopK: 5,
  vectorSimilarityThreshold: 0.5,

  // Conversation settings
  maxConversationHistory: 10,

  // HuggingFace API
  huggingFaceApiKey: process.env.HUGGINGFACE_API_KEY || '',

  // Known service names (must match seed.ts)
  serviceNames: ['Meeting Room', 'Hot Desk', 'Private Office', 'Event Space', 'Training Room'],
  serviceNamesAr: ['قاعة اجتماعات', 'مكتب مشترك', 'مكتب خاص', 'قاعة فعاليات', 'قاعة تدريب'],

  // Known locations (from seed.ts branches)
  locationKeywords: ['amman', 'abdali', 'shmeisani', 'mecca', 'zahran', 'gardens', 'king abdullah'],
  locationKeywordsAr: ['عمان', 'العبدلي', 'الشميساني', 'مكة', 'زهران', 'الحدائق'],

  // Feature names (from seed.ts)
  featureNames: [
    'projector', 'whiteboard', 'video conferencing', 'hdmi', 'sound system',
    'microphone', 'ergonomic chairs', 'standing desk', 'lockable storage',
    'natural lighting', 'soundproofing', 'catering',
  ],
  featureNamesAr: [
    'بروجكتور', 'سبورة', 'مؤتمرات فيديو', 'اتش دي ام اي', 'نظام صوت',
    'ميكروفون', 'كراسي مريحة', 'مكتب واقف', 'خزائن', 'إضاءة طبيعية',
    'عزل صوتي', 'تقديم طعام',
  ],
} as const;
