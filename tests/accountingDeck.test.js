const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');

const deck = JSON.parse(readFileSync(join(__dirname, '../data/cards-contabilidade-auditoria.json'), 'utf8'));

test('accounting and auditing deck has complete cards sourced from the two legal texts', () => {
  const ids = deck.cards.map(card => card.id);
  const requiredTypes = ['concept', 'date', 'exception', 'formula', 'list', 'procedure', 'rule'];
  const permittedSources = new Set([
    'https://www2.camara.leg.br/legin/fed/lei/1970-1979/lei-6404-15-dezembro-1976-368447-normaatualizada-pl.pdf',
    'https://www2.camara.leg.br/legin/fed/leicom/2001/leicomplementar-105-10-janeiro-2001-355754-normaatualizada-pl.pdf'
  ]);

  assert.equal(new Set(ids).size, ids.length);
  for (const card of deck.cards) {
    assert.ok(card.id && card.topic && card.question && card.answer);
    assert.ok(permittedSources.has(card.source), `Unexpected source for ${card.id}`);
  }
  for (const type of requiredTypes) {
    assert.ok(deck.cards.some(card => card.type === type), `Missing card type: ${type}`);
  }
});
