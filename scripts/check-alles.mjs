// Alle controles (check:*) naast elkaar, vier tegelijk. Draaien: npm run check
import { exec } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { promisify } from 'node:util';

const run = promisify(exec);
const rij = Object.keys(JSON.parse(readFileSync('package.json', 'utf8')).scripts).filter((s) => s.startsWith('check:'));
let mis = 0;
const werk = async () => {
  for (let c; (c = rij.shift()); ) {
    try {
      await run(`npm run -s ${c}`);
      console.log(`ok    ${c}`);
    } catch (e) {
      mis++;
      console.log(`FOUT  ${c}\n${(e.stderr || e.stdout || String(e)).slice(0, 1500)}`);
    }
  }
};
await Promise.all(Array.from({ length: 4 }, werk));
process.exit(mis ? 1 : 0);
