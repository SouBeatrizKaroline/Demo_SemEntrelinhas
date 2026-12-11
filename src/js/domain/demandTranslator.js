/**
 * Motor linguístico determinístico (100% local, sem API paga) para o Tradutor de Demandas.
 * Identifica ambiguidades comuns no trabalho (tech, administrativo, financeiro e atendimento),
 * extrai passos objetivos e sugere perguntas diretas.
 */

export const SAMPLE_DEMANDS = Object.freeze([
  {
    id: 'urgente_vago',
    label: 'Administrativo/Financeiro: "Dá uma olhada pra ontem"',
    text: 'Oi, tudo bem? Dá uma olhada naquela planilha de clientes e dá uma melhorada nela pra ontem, depois a gente alinha se precisa mandar pro diretor.'
  },
  {
    id: 'feedback_indireto',
    label: 'Corporativo/Apresentação: "Faltou um toque a mais"',
    text: 'Gostei do rascunho da apresentação, mas acho que faltou um toque mais executivo e objetivo. Vê se consegue ajustar assim que der.'
  },
  {
    id: 'reuniao_surpresa',
    label: 'Tecnologia/Produto: "Vamos fazer uma call rápida?"',
    text: 'Tem 5 minutinhos agora pra gente falar de várias coisas do projeto? Preciso que você assuma umas pendências da sprint.'
  },
  {
    id: 'atendimento_operacoes',
    label: 'Atendimento/Operações: "Resolve isso logo"',
    text: 'Aquele cliente reclamou de novo, tenta dar um jeito nisso logo e vê se precisa avisar o financeiro depois.'
  }
]);

const AMBIGUITY_RULES = Object.freeze([
  {
    id: 'prazo_vago',
    pattern: /\b(pra ontem|assim que der|quando puder|o quanto antes|logo|urgente|rapidinho|agora)\b/i,
    label: 'Prazo indefinido ou urgência vaga',
    question: 'Qual é a data e o horário exatos para essa entrega? Se for prioridade imediata, qual tarefa atual devo pausar?'
  },
  {
    id: 'acao_vaga',
    pattern: /\b(d[aá] uma olhada|d[aá] uma melhorada|dar um jeito|ver isso|toque a mais|mais executivo|mais bonito|alinhar depois|v[aá]rias coisas|umas pend[eê]ncias)\b/i,
    label: 'Ação ou critério de qualidade subjetivo',
    question: 'Quais 2 ou 3 critérios objetivos definem que essa entrega está pronta e aprovada?'
  },
  {
    id: 'referencia_oculta',
    pattern: /\b(naquela|naquele|disso|nisso|aquela planilha|aquele arquivo|aquele cliente|o projeto)\b/i,
    label: 'Referência sem link, protocolo ou arquivo explícito',
    question: 'Pode confirmar o link, protocolo ou nome exato do arquivo/card que devo usar como base?'
  },
  {
    id: 'decisao_aberta',
    pattern: /\b(depois a gente v[eê]|se precisar|v[eê] se precisa|talvez|vamos ver|quem sabe)\b/i,
    label: 'Próximo passo ou destinatário indefinido',
    question: 'Quem vai revisar ou receber essa entrega final e em qual formato (PDF, link, planilha ou texto)?'
  },
  {
    id: 'call_sem_pauta',
    pattern: /\b(5 minutinhos|call r[aá]pida|falar de v[aá]rias coisas|bater um papo)\b/i,
    label: 'Convite síncrono sem pauta prévia',
    question: 'Pode mandar os 2 ou 3 tópicos principais por escrito antes da conversa para eu já levar as respostas prontas?'
  }
]);

const DATE_OR_TIME_REGEX = /\b(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|\d{1,2}h(?:\d{2})?|segunda|terça|quarta|quinta|sexta|sábado|domingo|hoje|amanhã)\b/i;

function extractActionSteps(rawText) {
  const cleaned = rawText
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return [];

  const clauses = cleaned
    .split(/[.!?;]+|\b(?:e depois|e também|mas)\b/i)
    .map((part) => part.trim())
    .filter((part) => part.length > 6 && !/^(oi|olá|tudo bem|bom dia|boa tarde|boa noite)$/i.test(part));

  if (clauses.length === 0) {
    return [`Revisar o pedido recebido: "${cleaned}"`];
  }

  return clauses.slice(0, 5).map((clause, index) => `Passo ${index + 1}: ${clause.charAt(0).toUpperCase()}${clause.slice(1)}.`);
}

export function analyzeDemand(rawText) {
  const text = typeof rawText === 'string' ? rawText.trim() : '';
  if (!text) {
    return {
      isEmpty: true,
      clarityScore: 0,
      clarityLabel: 'Cole uma mensagem para analisar',
      findings: [],
      steps: [],
      hasExplicitDeadline: false,
      questions: [],
      replyDraft: ''
    };
  }

  const findings = [];
  const questions = [];

  for (const rule of AMBIGUITY_RULES) {
    const match = text.match(rule.pattern);
    if (match) {
      findings.push({
        id: rule.id,
        label: rule.label,
        matchedTerm: match[0]
      });
      questions.push(rule.question);
    }
  }

  const hasExplicitDeadline = DATE_OR_TIME_REGEX.test(text);
  if (!hasExplicitDeadline && !findings.some((item) => item.id === 'prazo_vago')) {
    findings.push({
      id: 'sem_prazo',
      label: 'Nenhum prazo explícito encontrado na mensagem',
      matchedTerm: 'ausência de data/hora'
    });
    questions.push('Qual é o prazo exato (dia e horário) para concluir essa demanda?');
  }

  const penalty = Math.min(findings.length * 18, 80);
  const clarityScore = Math.max(20, 100 - penalty);

  let clarityLabel = 'Alta objetividade operacional';
  if (clarityScore < 60) {
    clarityLabel = 'Muitas entrelinhas: alto risco de retrabalho ou desgaste';
  } else if (clarityScore < 85) {
    clarityLabel = 'Objetividade parcial: vale confirmar pontos faltantes';
  }

  const steps = extractActionSteps(text);

  const replyLines = [
    'Recebi sua mensagem! Para eu entregar exatamente no formato e no prazo certos, pode confirmar rapidinho:'
  ];

  const selectedQuestions = questions.slice(0, 3);
  if (selectedQuestions.length === 0) {
    replyLines.length = 0;
    replyLines.push('Recebi a demanda e o escopo está objetivo. Vou seguir com os passos combinados e aviso assim que concluir.');
  } else {
    selectedQuestions.forEach((question, index) => {
      replyLines.push(`${index + 1}. ${question}`);
    });
  }

  return {
    isEmpty: false,
    clarityScore,
    clarityLabel,
    findings,
    steps,
    hasExplicitDeadline,
    questions: selectedQuestions,
    replyDraft: replyLines.join('\n')
  };
}
