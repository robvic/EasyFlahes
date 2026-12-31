const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');

const deck = JSON.parse(readFileSync(join(__dirname, '../data/cards-contabilidade-auditoria.json'), 'utf8'));

const CFC_DOCS = 'https://www1.cfc.org.br/sisweb/SRE/docs/';
const pdfSources = [
  'https://www2.camara.leg.br/legin/fed/lei/1970-1979/lei-6404-15-dezembro-1976-368447-normaatualizada-pl.pdf',
  ...[
    'NBCTG48_rev25', 'NBCTG25%28R2%29_rev16', 'NBCTG18%28R4%29', 'ITG09%28R2%29', 'NBCTG36%28R3%29',
    'NBCTG15%28R4%29_rev16', 'NBCTG01%28R4%29', 'NBCTG27%28R4%29_rev18', 'NBCTG16%28R2%29',
    'NBCTG31%28R4%29', 'NBCTG04%28R4%29', 'NBCTG46%28R2%29', 'NBCTG07%28R2%29',
    'NBCTG23%28R2%29_rev13', 'RES_1222'
  ].map(name => `${CFC_DOCS}${name}.pdf`)
];

test('accounting and auditing deck has complete cards sourced from the reference texts', () => {
  const ids = deck.cards.map(card => card.id);
  const questions = deck.cards.map(card => card.question);
  const requiredTypes = ['concept', 'date', 'exception', 'formula', 'list', 'procedure', 'rule'];
  const permittedSources = new Set([
    ...pdfSources,
    'https://www2.camara.leg.br/legin/fed/leicom/2001/leicomplementar-105-10-janeiro-2001-355754-normaatualizada-pl.pdf'
  ]);

  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(questions).size, questions.length);
  for (const card of deck.cards) {
    assert.ok(card.id && card.topic && card.question && card.answer);
    assert.ok(permittedSources.has(card.source), `Unexpected source for ${card.id}`);
    assert.ok(requiredTypes.includes(card.type), `Unknown type for ${card.id}`);
    if (card.type === 'formula' && card.formula) assert.match(card.formula, /^\$\$[\s\S]+\$\$$/);
  }
  for (const source of pdfSources) {
    assert.ok(deck.cards.some(card => card.source === source), `No cards from ${source}`);
  }
  for (const type of requiredTypes) {
    assert.ok(deck.cards.some(card => card.type === type), `Missing card type: ${type}`);
  }
});
