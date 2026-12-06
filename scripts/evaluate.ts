
import { readFile } from 'node:fs/promises';
import { runMoodAgent } from '../src/ollama-agent';

interface EvaluationCase {
  id: number;
  input: string;
  expectedMood: string;
  expectedEnergy: 'low' | 'medium' | 'high';
}

const DELAY_BETWEEN_REQUESTS = 5000;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const file = await readFile('evals/dataset.json', 'utf-8');
  const dataset: EvaluationCase[] = JSON.parse(file);

  let passed = 0;
  let failed = 0;
  let index = 0;

  console.log(`Starting evaluation: ${dataset.length} cases`);
  console.log(`Delay between requests: ${DELAY_BETWEEN_REQUESTS / 1000}s\n`);

  for (const testCase of dataset) {
    if (index > 0) {
      await delay(DELAY_BETWEEN_REQUESTS);
    }

    index++;

    try {
      const result = await runMoodAgent({
        text: testCase.input,
      });

      const moodCorrect =
        result.analysis.mood.toLowerCase().trim() ===
        testCase.expectedMood.toLowerCase().trim();

      const energyCorrect =
        result.analysis.energy === testCase.expectedEnergy;

      const success = moodCorrect && energyCorrect;

      if (success) {
        passed++;
      } else {
        failed++;
      }

      console.log(
        `${success ? 'PASS' : 'FAIL'} #${testCase.id} | ` +
        `Expected: ${testCase.expectedMood}/${testCase.expectedEnergy} | ` +
        `Actual: ${result.analysis.mood}/${result.analysis.energy}`,
      );
    } catch (error) {
      failed++;

      console.log(
        `ERROR #${testCase.id}:`,
        error instanceof Error ? error.message : error,
      );
    }
  }

  const accuracy = dataset.length > 0
    ? (passed / dataset.length) * 100
    : 0;

  console.log('\n========== EVALUATION SUMMARY ==========');
  console.log(`Total: ${dataset.length}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Accuracy: ${accuracy.toFixed(2)}%`);
  console.log('Target: 80%');
  console.log(accuracy >= 80 ? 'TARGET ACHIEVED' : 'TARGET NOT ACHIEVED');
}

main().catch((error) => {
  console.error('Evaluation failed:', error);
  process.exitCode = 1;
});
