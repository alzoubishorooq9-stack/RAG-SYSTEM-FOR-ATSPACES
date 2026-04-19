import { StateGraph, START, END } from '@langchain/langgraph';
import { AgentState, type AgentStateType } from './state';
import { Intent } from './types';

import { inputProcessor } from './nodes/inputProcessor';
import { intentClassifier } from './nodes/intentClassifier';
import { vectorSearch } from './nodes/vectorSearch';
import { structuredQuery } from './nodes/structuredQuery';
import { responseGenerator } from './nodes/responseGenerator';
import { conversationSaver } from './nodes/conversationSaver';

// Route after intent classification
function routeByIntent(state: AgentStateType): string {
  switch (state.intent) {
    case Intent.KNOWLEDGE:
      return 'vectorSearch';
    case Intent.STRUCTURED:
      return 'structuredQuery';
    case Intent.HYBRID:
      return 'vectorSearch'; // vector first, then structured
    case Intent.CHITCHAT:
      return 'responseGenerator';
    default:
      return 'vectorSearch';
  }
}

// After vector search, decide next step
function routeAfterVector(state: AgentStateType): string {
  if (state.intent === Intent.HYBRID) {
    return 'structuredQuery';
  }
  return 'responseGenerator';
}

// Build the graph
const workflow = new StateGraph(AgentState)
  .addNode('inputProcessor', inputProcessor)
  .addNode('intentClassifier', intentClassifier)
  .addNode('vectorSearch', vectorSearch)
  .addNode('structuredQuery', structuredQuery)
  .addNode('responseGenerator', responseGenerator)
  .addNode('conversationSaver', conversationSaver)

  // Entry
  .addEdge(START, 'inputProcessor')
  .addEdge('inputProcessor', 'intentClassifier')

  // Conditional routing from classifier
  .addConditionalEdges('intentClassifier', routeByIntent, {
    vectorSearch: 'vectorSearch',
    structuredQuery: 'structuredQuery',
    responseGenerator: 'responseGenerator',
  })

  // After vector search
  .addConditionalEdges('vectorSearch', routeAfterVector, {
    structuredQuery: 'structuredQuery',
    responseGenerator: 'responseGenerator',
  })

  // Structured query → response
  .addEdge('structuredQuery', 'responseGenerator')

  // Response generator → save → END
  .addEdge('responseGenerator', 'conversationSaver')
  .addEdge('conversationSaver', END);

export const graph = workflow.compile();
