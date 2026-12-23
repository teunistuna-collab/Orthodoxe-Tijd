// Controle van het daglicht op de Vandaag-banner (lib/daglicht.ts). Draaien: npm run check:daglicht
import assert from 'node:assert/strict';
import { lichtOp } from '../src/lib/daglicht';

assert.equal(lichtOp(7.5).y, 415, 'halverwege 6.00 en 9.00');
assert.ok(lichtOp(9).x < 768 && lichtOp(15).x > 768, 'morgen links, middag rechts');
for (let m = 0; m < 1440; m++)
  for (const [naam, w] of Object.entries(lichtOp(m / 60))) assert.ok(Number.isFinite(w), `${naam} om ${m} minuten`);
assert.equal(JSON.stringify({ ...lichtOp(24 - 1e-9), uur: 0 }), JSON.stringify(lichtOp(0)), 'middernacht sluit aan');
console.log('daglicht: in orde');
