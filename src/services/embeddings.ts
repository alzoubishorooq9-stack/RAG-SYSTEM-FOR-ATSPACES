import { HfInference } from '@huggingface/inference';
import { config } from '../config';

const hf = new HfInference(config.huggingFaceApiKey);

export async function embedQuery(text: string): Promise<number[]> {
  const response = await hf.featureExtraction({
    model: config.embeddingModel,
    inputs: text,
  });

  // Response can be nested array — extract the flat embedding vector
  const embedding = Array.isArray(response[0])
    ? (response as number[][])[0]
    : (response as number[]);

  return embedding;
}
