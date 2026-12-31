const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');

const deck = JSON.parse(readFileSync(join(__dirname, '../data/cards-legislacao-tributaria.json'), 'utf8'));

test('tax legislation deck has complete, unique cards from official sources', () => {
  const requiredTypes = ['concept', 'date', 'exception', 'formula', 'list', 'procedure', 'rule'];
  const officialHosts = new Set([
    'www.planalto.gov.br',
    'www2.camara.leg.br',
    'www.gov.br',
    'normasinternet2.receita.fazenda.gov.br',
    'portalin.inss.gov.br'
  ]);
  const normalize = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

  assert.equal(new Set(deck.cards.map(card => card.id)).size, deck.cards.length);
  assert.equal(new Set(deck.cards.map(card => normalize(card.question))).size, deck.cards.length);
  for (const card of deck.cards) {
    assert.ok(card.id && card.topic && card.question && card.answer, `Incomplete card ${card.id}`);
    assert.ok(requiredTypes.includes(card.type), `Unknown type for ${card.id}`);
    assert.ok(officialHosts.has(new URL(card.source).host), `Unexpected source for ${card.id}`);
    if (card.type === 'formula') assert.match(card.formula ?? '', /^\$\$[\s\S]+\$\$$/, card.id);
  }
  for (const type of requiredTypes) {
    assert.ok(deck.cards.some(card => card.type === type), `Missing card type: ${type}`);
  }
});
