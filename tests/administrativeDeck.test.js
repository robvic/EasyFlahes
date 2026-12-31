const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');

const deck = JSON.parse(readFileSync(join(__dirname, '../data/cards-direito-administrativo.json'), 'utf8'));

test('administrative law deck covers every requested law and topic with complete, unique cards', () => {
  const requiredTypes = ['concept', 'date', 'exception', 'formula', 'list', 'procedure', 'rule'];
  const requiredTopics = [
    'Licitações (Lei 14.133)', 'Contratos e Sanções (Lei 14.133)', 'Regime dos Servidores (Lei 8.112)',
    'Improbidade Administrativa (Lei 8.429)', 'Consórcios Públicos (Lei 11.107)',
    'Processo Administrativo (Lei 9.784)', 'Acesso à Informação (Lei 12.527)', 'Proteção de Dados (Lei 13.709)',
    'Poderes Administrativos', 'Ato Administrativo', 'Organização Administrativa', 'Órgãos Públicos',
    'Servidores Públicos', 'Controle e Responsabilização da Administração',
    'Responsabilidade Extracontratual do Estado', 'Serviços Públicos', 'Bens Públicos',
    'Intervenção do Estado na Propriedade', 'Terceiro Setor'
  ];
  const normalize = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

  assert.equal(new Set(deck.cards.map(card => card.id)).size, deck.cards.length);
  assert.equal(new Set(deck.cards.map(card => normalize(card.question))).size, deck.cards.length);
  assert.deepEqual([...new Set(deck.cards.map(card => card.topic))].sort(), [...requiredTopics].sort());
  for (const card of deck.cards) {
    assert.ok(card.id && card.question && card.answer, `Incomplete card ${card.id}`);
    assert.ok(requiredTypes.includes(card.type), `Unknown type for ${card.id}`);
    if (card.type === 'formula') assert.match(card.formula ?? '', /^\$\$[\s\S]+\$\$$/, card.id);
    if (card.source) {
      assert.match(new URL(card.source).host, /\.(gov|jus|leg)\.br$/, `Unofficial source for ${card.id}`);
    } else {
      assert.match(card.answer, /doutrina/i, `Card without source must be marked as doctrine: ${card.id}`);
    }
  }
  for (const type of requiredTypes) {
    assert.ok(deck.cards.some(card => card.type === type), `Missing card type: ${type}`);
  }
});
