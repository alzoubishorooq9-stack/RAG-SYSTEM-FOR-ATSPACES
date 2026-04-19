import 'dotenv/config';
import * as readline from 'readline';
import { graph } from './graph';
import { prisma } from './db';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

async function main() {
  console.log('══════════════════════════════════════════');
  console.log('  AtSpaces Hybrid RAG Agent');
  console.log('  Type your question in English or Arabic');
  console.log('  Type "exit" to quit');
  console.log('══════════════════════════════════════════\n');

  let conversationId: number | null = null;
  let customerId: number | null = null;

  const askQuestion = async () => {
    const input = await question('You: ');
    const trimmed = input.trim();

    if (!trimmed || trimmed.toLowerCase() === 'exit') {
      console.log('\nGoodbye!');
      rl.close();
      await prisma.$disconnect();
      return;
    }

    try {
      console.log('  [Processing...]');
      const result = await graph.invoke({
        userMessage: trimmed,
        conversationId,
        customerId,
        language: 'en',
        conversationHistory: [],
        intent: '',
        entities: {},
        vectorResults: [],
        structuredResults: [],
        response: '',
      });

      conversationId = result.conversationId;
      console.log(`\nAgent: ${result.response}\n`);
    } catch (error: any) {
      console.error(`\nError: ${error.message}\n`);
    }

    askQuestion();
  };

  askQuestion();
}

main().catch(console.error);
