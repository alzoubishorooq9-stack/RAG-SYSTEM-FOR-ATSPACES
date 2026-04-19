import { generateResponse } from '../services/llm';
import type { AgentStateType } from '../state';

const SYSTEM_PROMPT_EN = `You are the AtSpaces AI assistant — a helpful, friendly bilingual assistant for a coworking space booking platform in Jordan.

Your role:
- Help customers find and book coworking spaces (meeting rooms, hot desks, private offices, event spaces, training rooms)
- Answer questions about policies, pricing, availability, facilities, and features
- Provide accurate information based ONLY on the context provided below
- If the context does not contain enough information, say so honestly — do not make things up
- Be concise and helpful. Use bullet points for lists.
- Prices are in Jordanian Dinars (JOD)

Respond in English.`;

const SYSTEM_PROMPT_AR = `أنت مساعد AtSpaces الذكي — مساعد ودود ثنائي اللغة لمنصة حجز مساحات العمل المشتركة في الأردن.

دورك:
- مساعدة العملاء في إيجاد وحجز مساحات العمل (قاعات اجتماعات، مكاتب مشتركة، مكاتب خاصة، قاعات فعاليات، قاعات تدريب)
- الإجابة على أسئلة حول السياسات والأسعار والتوفر والمرافق والميزات
- تقديم معلومات دقيقة بناءً فقط على السياق المقدم أدناه
- إذا لم يحتوِ السياق على معلومات كافية، اذكر ذلك بصراحة — لا تختلق معلومات
- كن مختصراً ومفيداً. استخدم النقاط للقوائم.
- الأسعار بالدينار الأردني

أجب باللغة العربية.`;

function buildContext(state: AgentStateType): string {
  const parts: string[] = [];

  if (state.vectorResults && state.vectorResults.length > 0) {
    parts.push('=== Information from our knowledge base ===');
    state.vectorResults.forEach((r, i) => {
      parts.push(`[${i + 1}] (Source: ${r.document}, relevance: ${(r.similarity * 100).toFixed(0)}%)`);
      parts.push(r.content);
      parts.push('');
    });
  }

  if (state.structuredResults && state.structuredResults.length > 0) {
    parts.push('=== Live data from our system ===');
    state.structuredResults.forEach((r) => {
      parts.push(`[${r.type.toUpperCase()}]`);
      parts.push(r.summary);
      parts.push('');
    });
  }

  if (state.conversationHistory && state.conversationHistory.length > 0) {
    parts.push('=== Recent conversation ===');
    state.conversationHistory.forEach((m) => {
      parts.push(`${m.role === 'USER' ? 'Customer' : 'Assistant'}: ${m.content}`);
    });
    parts.push('');
  }

  return parts.join('\n');
}

export async function responseGenerator(state: AgentStateType): Promise<Partial<AgentStateType>> {
  const systemPrompt = state.language === 'ar' ? SYSTEM_PROMPT_AR : SYSTEM_PROMPT_EN;
  const context = buildContext(state);

  const userPrompt = context
    ? `${context}\n\n---\nCustomer's question: ${state.userMessage}`
    : `Customer's question: ${state.userMessage}`;

  const response = await generateResponse(systemPrompt, userPrompt);

  if (!response) {
    const fallback = state.language === 'ar'
      ? 'عذراً، لم أتمكن من معالجة طلبك حالياً. يرجى المحاولة مرة أخرى.'
      : 'Sorry, I could not process your request at the moment. Please try again.';
    return { response: fallback };
  }

  return { response };
}
