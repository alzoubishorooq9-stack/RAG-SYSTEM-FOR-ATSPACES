import { HfInference } from '@huggingface/inference';
import { config } from '../config';

const hf = new HfInference(config.huggingFaceApiKey);

export async function generateResponse(
  systemPrompt: string,
  userPrompt: string,
  options?: { maxTokens?: number; temperature?: number }
): Promise<string> {
  const maxTokens = options?.maxTokens ?? config.llmMaxTokens;
  const temperature = options?.temperature ?? config.llmTemperature;

  try {
    const response = await hf.chatCompletion({
      model: config.llmModel,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: maxTokens,
      temperature,
    });

    return response.choices[0]?.message?.content?.trim() || '';
  } catch (error: any) {
    console.error(`LLM error with ${config.llmModel}: ${error.message}`);

    // Fallback to smaller model
    try {
      const fallback = await hf.chatCompletion({
        model: config.llmFallbackModel,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: maxTokens,
        temperature,
      });

      return fallback.choices[0]?.message?.content?.trim() || '';
    } catch (fallbackError: any) {
      console.error(`Fallback LLM error: ${fallbackError.message}`);
      return '';
    }
  }
}
