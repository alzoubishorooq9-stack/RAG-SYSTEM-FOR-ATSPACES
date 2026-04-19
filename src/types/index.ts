export enum Intent {
  KNOWLEDGE = 'KNOWLEDGE',
  STRUCTURED = 'STRUCTURED',
  HYBRID = 'HYBRID',
  CHITCHAT = 'CHITCHAT',
}

export enum Language {
  AR = 'ar',
  EN = 'en',
}

export interface ParsedEntities {
  serviceType?: string;
  branchName?: string;
  location?: string;
  date?: string;
  priceRange?: { min?: number; max?: number };
  capacity?: number;
  features?: string[];
  bookingNumber?: string;
  customerId?: number;
}

export interface VectorSearchResult {
  id: string;
  document: string;
  content: string;
  metadata: Record<string, any>;
  similarity: number;
}

export interface StructuredQueryResult {
  type: string;
  data: any[];
  summary: string;
}

export interface ConversationMessage {
  role: 'USER' | 'AI';
  content: string;
}
