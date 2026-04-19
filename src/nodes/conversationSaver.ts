import { prisma } from '../db';
import type { AgentStateType } from '../state';

export async function conversationSaver(state: AgentStateType): Promise<Partial<AgentStateType>> {
  // Skip persistence if no customerId (anonymous/test mode)
  if (!state.customerId) {
    return {};
  }

  try {
    let conversationId = state.conversationId;

    // Create a new conversation if none exists
    if (!conversationId) {
      const conv = await prisma.conversation.create({
        data: {
          customerId: state.customerId,
          status: 'ACTIVE',
          messageCount: 0,
        },
      });
      conversationId = conv.id;
    }

    // Save user message and AI response
    await prisma.message.createMany({
      data: [
        {
          conversationId,
          senderType: 'USER',
          messageText: state.userMessage,
        },
        {
          conversationId,
          senderType: 'AI',
          messageText: state.response,
        },
      ],
    });

    // Update conversation message count
    await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        messageCount: { increment: 2 },
      },
    });

    return { conversationId };
  } catch (error: any) {
    console.error(`  [ConversationSaver] Error: ${error.message}`);
    return {};
  }
}
