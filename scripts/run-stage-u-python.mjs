// Local CPython check for Stage U's executable interview challenges.
// Confirms each reference solution passes its assertions and each starter fails.
import { PYTHON_CHALLENGES } from '../src/core/career-academy.js';
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'quantcamp-stage-u-'));
let failures = 0;
try {
  for (const challenge of PYTHON_CHALLENGES) {
    const file = join(dir, `${challenge.id}.py`);
    const run = source => {
      writeFileSync(file, `${source}\n\n${challenge.testCode}\n`);
      return spawnSync('python3', [file], { encoding: 'utf8', timeout: 10000 });
    };
    const solution = run(challenge.solutionCode);
    const starter = run(challenge.starterCode);
    const passed = solution.status === 0;
    const starterRejected = starter.status !== 0;
    console.log(`${challenge.id}: reference ${passed ? 'PASS' : 'FAIL'}, starter ${starterRejected ? 'fails as required' : 'UNEXPECTEDLY PASSES'}`);
    if (!passed || !starterRejected) {
      failures++;
      if (!passed) process.stderr.write(solution.stderr || solution.stdout || 'Reference solution failed.\n');
      if (!starterRejected) process.stderr.write('Starter unexpectedly passed the validation tests.\n');
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(`${PYTHON_CHALLENGES.length - failures}/${PYTHON_CHALLENGES.length} Stage U Python reference solutions passed; all starters were rejected as expected.`);
process.exit(failures ? 1 : 0);
