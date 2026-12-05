
import { readFile } from 'node:fs/promises';
import { runMoodAgent } from '../src/ollama-agent';

interface EvaluationCase {
  id: number;
  input: string;
  expectedMood: string;
  expectedEnergy: 'low' | 'medium' | 'high';
}

async function main() {
  const file = await readFile('evals/dataset.json', 'utf-8');
  const dataset: EvaluationCase[] = JSON.parse(file);

  let passed = 0;
  let failed = 0;

  console.log(`Starting evaluation: ${dataset.length} cases\n`);

  for (const testCase of dataset) {
    try {
      const result = await runMoodAgent({
        text: testCase.input,
      });

      const moodCorrect =
        result.analysis.mood.toLowerCase().trim() ===
        testCase.expectedMood.toLowerCase();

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

  const accuracy = (passed / dataset.length) * 100;

  console.log('\n========== EVALUATION SUMMARY ==========');
  console.log(`Total: ${dataset.length}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Accuracy: ${accuracy.toFixed(2)}%`);
  console.log(`Target: 80%`);
  console.log(accuracy >= 80 ? 'TARGET ACHIEVED' : 'TARGET NOT ACHIEVED');
}

main().catch((error) => {
  console.error('Evaluation failed:', error);
  process.exitCode = 1;
});
