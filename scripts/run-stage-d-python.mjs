// Local (non-browser) check: runs every Stage D reference solution + testCode under CPython 3,
// and confirms each starter fails the tests. This is NOT a Pyodide test.
import { phase17DepthExpansionStageD as D } from '../src/data/courses/phase17-depth-expansion-stage-d.js';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const dir = mkdtempSync(join(tmpdir(), 'qc-'));
let bad = 0;
for (const [id, m] of Object.entries(D)) {
  const ex = m.lessons[0].codingExercise;
  const run = src => { const f = join(dir, 't.py'); writeFileSync(f, src); return spawnSync('python3', [f], { encoding: 'utf8' }).status === 0; };
  const solOk = run(ex.solutionCode + '\n' + ex.testCode);
  const starterFails = !run(ex.starterCode + '\n' + ex.testCode);
  console.log(`${id}: solution ${solOk ? 'PASS' : 'FAIL'}, starter ${starterFails ? 'fails as required' : 'UNEXPECTEDLY PASSES'}`);
  if (!solOk || !starterFails) bad++;
}
process.exit(bad ? 1 : 0);
