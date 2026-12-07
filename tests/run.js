// Runs the automated checks on a computer: node tests/run.js
import { tests } from './music.tests.js';

let failed = 0;
for (const t of tests) {
  try {
    t.fn();
    console.log('  ok   ' + t.name);
  } catch (e) {
    failed++;
    console.log('  FAIL ' + t.name + '\n       ' + e.message);
  }
}
console.log('\n' + (tests.length - failed) + ' of ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
