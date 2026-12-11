/**
 * Catálogo imutável de dimensões operacionais do Acordo de Trabalho.
 * Regra de domínio: nunca solicitar diagnóstico médico, laudo ou dado clínico.
 */

export const AGREEMENT_DIMENSIONS = Object.freeze([
  {
    id: 'canalDemandas',
    label: 'Como prefiro receber novas tarefas e alinhamentos',
    hint: 'Define o canal principal para reduzir perda de contexto.',
    options: [
      { id: 'escrito_primeiro', label: 'Por escrito primeiro (mensagem ou card), com call curta só se houver dúvida' },
      { id: 'call_com_resumo', label: 'Conversa rápida seguida de resumo escrito com prazo e critérios' },
      { id: 'misto_combinado', label: 'Tanto faz o canal, desde que a entrega final fique registrada por escrito' }
    ]
  },
  {
    id: 'reunioes',
    label: 'Como funciono melhor em reuniões',
    hint: 'Ajuda a equipe a evitar reuniões de improviso e desgaste desnecessário.',
    options: [
      { id: 'pauta_previa', label: 'Preciso da pauta antes da reunião e prefiro câmera opcional' },
      { id: 'blocos_curtos', label: 'Prefiro reuniões objetivas de até 30 minutos com avisos prévios' },
      { id: 'sem_restricao', label: 'Me adapto bem a reuniões síncronas, desde que tenham objetivo explícito' }
    ]
  },
  {
    id: 'focoInterrupcoes',
    label: 'Proteção de foco e interrupções no dia a dia',
    hint: 'Evita sobrecarga cognitiva causada por mensagens soltas o tempo todo.',
    options: [
      { id: 'blocos_assincronos', label: 'Agrupar perguntas não urgentes em blocos e sinalizar quando algo for urgente' },
      { id: 'agenda_foco', label: 'Respeitar blocos de foco marcados na agenda para entregas complexas' },
      { id: 'chat_aberto', label: 'Posso responder mensagens ao longo do dia, se o assunto já vier direto na primeira frase' }
    ]
  },
  {
    id: 'feedback',
    label: 'Como prefiro receber feedback e correções',
    hint: 'Substitui indiretas por orientações concretas e acionáveis.',
    options: [
      { id: 'direto_escrito', label: 'Direto, literal e com exemplo prático do que ajustar (preferencialmente por escrito)' },
      { id: 'um_a_um_calmo', label: 'Em conversa 1:1 agendada com antecedência e pauta objetiva' },
      { id: 'rapido_no_fluxo', label: 'Ajustes pontuais rápidos durante a tarefa, sempre com critério objetivo' }
    ]
  },
  {
    id: 'prioridadeMudanca',
    label: 'Quando a prioridade muda no meio do caminho',
    hint: 'Garante previsibilidade e evita acúmulo invisível de demandas.',
    options: [
      { id: 'explicitar_troca', label: 'Dizer explicitamente o que sai da fila para a nova tarefa entrar' },
      { id: 'prazo_renegociado', label: 'Revisar o prazo das outras entregas junto comigo antes de confirmar' },
      { id: 'resumo_diario', label: 'Alinhar a ordem das prioridades no início do dia ou da sprint' }
    ]
  }
]);

export function createInitialAgreement() {
  return {
    nome: '',
    papel: '',
    canalDemandas: 'escrito_primeiro',
    reunioes: 'pauta_previa',
    focoInterrupcoes: 'blocos_assincronos',
    feedback: 'direto_escrito',
    prioridadeMudanca: 'explicitar_troca',
    notaExtra: ''
  };
}

export function findOptionLabel(dimensionId, optionId) {
  const dimension = AGREEMENT_DIMENSIONS.find((item) => item.id === dimensionId);
  if (!dimension) return '';
  const option = dimension.options.find((opt) => opt.id === optionId);
  return option ? option.label : '';
}
