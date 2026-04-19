import { Annotation } from '@langchain/langgraph';
import type {
  ConversationMessage,
  ParsedEntities,
  VectorSearchResult,
  StructuredQueryResult,
} from './types';

export const AgentState = Annotation.Root({
  // Input
  userMessage: Annotation<string>,
  conversationId: Annotation<number | null>,
  customerId: Annotation<number | null>,

  // After Input Processor
  language: Annotation<'ar' | 'en'>,
  conversationHistory: Annotation<ConversationMessage[]>,

  // After Intent Classifier
  intent: Annotation<string>,
  entities: Annotation<ParsedEntities>,

  // After retrieval nodes
  vectorResults: Annotation<VectorSearchResult[]>,
  structuredResults: Annotation<StructuredQueryResult[]>,

  // Final output
  response: Annotation<string>,
});

export type AgentStateType = typeof AgentState.State;
