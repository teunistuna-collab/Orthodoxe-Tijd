import assert from 'node:assert/strict';
import { groepeerLezingen } from '../src/lib/htc';
// Intrede in de tempel (2026, 21 nov. juliaans): alleen feestlezingen, het Mettenevangelie hoort bij het feest
const intrede = groepeerLezingen([{ ref: 'Luke 1:39-49, 56', tag: 'Matins Gospel' }, { ref: 'Hebrews 9:1-7', tag: 'Theotokos' }, { ref: 'Luke 10:38-42; 11:27-28', tag: 'Theotokos' }]);
assert.equal(intrede.length, 1);
assert.equal(intrede[0].titel, 'Lezingen voor de Moeder Gods');
assert.equal(intrede[0].lezingen[0].type, 'Evangelie van de Metten');
// Kleiner feest (H. Barbara): dag en heilige apart, Mettenevangelie bij de heilige
const barbara = groepeerLezingen([{ ref: 'Matthew 25:1-13', tag: 'Matins Gospel' }, { ref: 'Hebrews 7:1-6', tag: '' }, { ref: 'Luke 20:9-18', tag: '' }, { ref: 'Galatians 3:23-29', tag: 'Great-martyr Barbara' }, { ref: 'Mark 5:24-34', tag: 'Great-martyr Barbara' }]);
assert.equal(barbara[0].titel, 'Lezingen van de dag');
assert.equal(barbara[0].lezingen.length, 2);
assert.equal(barbara[1].lezingen.length, 3);
// Zondag: het opstandingsevangelie blijft bij de dag
const zondag = groepeerLezingen([{ ref: 'Mark 16:1-8', tag: '(2nd Matins Gospel)' }, { ref: 'Ephesians 2:14-22', tag: '' }]);
assert.equal(zondag.length, 1);
assert.equal(zondag[0].lezingen.length, 2);
console.log('lezingen-check in orde');
