import test from 'node:test';
import assert from 'node:assert/strict';

import { createInitialAgreement } from '../src/js/domain/agreementSchema.js';
import { encodeAgreement, decodeAgreement, sanitizeAgreement } from '../src/js/domain/agreementCodec.js';
import { buildManagerPlaybook, formatAgreementPlainText } from '../src/js/domain/managerTranslator.js';
import { analyzeDemand, SAMPLE_DEMANDS } from '../src/js/domain/demandTranslator.js';

test('agreementCodec: codifica e decodifica com integridade e acentuação PT-BR', () => {
  const original = {
    ...createInitialAgreement(),
    nome: 'Beatriz Karoline',
    papel: 'Equipe Infinito (Produto e Dev)',
    reunioes: 'blocos_curtos',
    notaExtra: 'Melhor foco das 9h às 11h, sem chamadas inesperadas.'
  };

  const token = encodeAgreement(original);
  const decoded = decodeAgreement(token);

  assert.equal(decoded.ok, true);
  assert.deepEqual(decoded.data, original);
});

test('agreementCodec: sanitiza opções inválidas para valores seguros', () => {
  const sanitized = sanitizeAgreement({
    nome: '   Ana   ',
    canalDemandas: 'valor_inexistente',
    feedback: 'um_a_um_calmo'
  });

  assert.equal(sanitized.nome, 'Ana');
  assert.equal(sanitized.canalDemandas, 'escrito_primeiro');
  assert.equal(sanitized.feedback, 'um_a_um_calmo');
});

test('agreementCodec: retorna erro controlado para token corrompido', () => {
  const result = decodeAgreement('%%%token_invalido%%%');
  assert.equal(result.ok, false);
  assert.ok(result.error.length > 0);
});

test('managerTranslator: gera 3 microações semanais, roteiro 1:1 e marcos 30/60/90 dias', () => {
  const agreement = {
    ...createInitialAgreement(),
    nome: 'Jefferson',
    papel: 'Desenvolvimento'
  };

  const playbook = buildManagerPlaybook(agreement);
  assert.equal(playbook.topThreeWeekly.length, 3);
  assert.equal(playbook.allActions.length, 5);
  assert.equal(playbook.ritual1on1.length, 3);
  assert.equal(playbook.milestones306090.length, 3);
  assert.match(playbook.headline, /Jefferson/);

  const plainText = formatAgreementPlainText(agreement);
  assert.match(plainText, /ACORDO DE TRABALHO \(SemEntrelinhas\)/);
  assert.match(plainText, /3 combinados práticos/);
});

test('demandTranslator: identifica ambiguidades nos 4 exemplos reais e gera resposta direta', () => {
  for (const sample of SAMPLE_DEMANDS) {
    const analysis = analyzeDemand(sample.text);
    assert.equal(analysis.isEmpty, false);
    assert.ok(analysis.findings.length >= 2, `Esperava ambiguidades em ${sample.id}`);
    assert.ok(analysis.clarityScore < 85, `Esperava objetividade reduzida em ${sample.id}`);
    assert.ok(analysis.questions.length >= 1);
    assert.ok(analysis.replyDraft.includes('1.'));
  }
});

test('demandTranslator: reconhece demanda objetiva com prazo explícito', () => {
  const clearMessage = 'Atualize o arquivo relatorio_q4.pdf com os 3 gráficos finais e envie no canal #entregas até sexta 14/12 às 18h.';
  const analysis = analyzeDemand(clearMessage);

  assert.equal(analysis.hasExplicitDeadline, true);
  assert.equal(analysis.findings.length, 0);
  assert.equal(analysis.clarityScore, 100);
});
