import { prisma } from '../db';
import { detectLanguage } from '../services/languageDetector';
import { config } from '../config';
import type { AgentStateType } from '../state';
import type { ConversationMessage } from '../types';

export async function inputProcessor(state: AgentStateType): Promise<Partial<AgentStateType>> {
  const language = detectLanguage(state.userMessage);
  let conversationHistory: ConversationMessage[] = [];
  let conversationId = state.conversationId;

  if (conversationId) {
    const messages = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'desc' },
      take: config.maxConversationHistory,
    });

    conversationHistory = messages.reverse().map((m) => ({
      role: m.senderType as 'USER' | 'AI',
      content: m.messageText,
    }));
  } else if (state.customerId) {
    const conv = await prisma.conversation.findFirst({
      where: { customerId: state.customerId, status: 'ACTIVE' },
      orderBy: { updatedAt: 'desc' },
    });

    if (conv) {
      conversationId = conv.id;
      const messages = await prisma.message.findMany({
        where: { conversationId: conv.id },
        orderBy: { createdAt: 'desc' },
        take: config.maxConversationHistory,
      });

      conversationHistory = messages.reverse().map((m) => ({
        role: m.senderType as 'USER' | 'AI',
        content: m.messageText,
      }));
    }
  }

  return {
    language,
    conversationHistory,
    conversationId,
  };
}
