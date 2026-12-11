/**
 * Traduz um Acordo de Trabalho em microações práticas e semanais para o gestor e equipe,
 * incluindo marcos de retenção de 30, 60 e 90 dias, sem jargão clínico.
 */

import { AGREEMENT_DIMENSIONS, findOptionLabel } from './agreementSchema.js';

const MANAGER_ACTION_MAP = Object.freeze({
  canalDemandas: {
    escrito_primeiro: {
      title: 'Enviar escopo por escrito antes de chamar em call',
      detail: 'Escreva objetivo, critério de pronto e prazo em mensagem ou card. Use chamada rápida apenas para tirar dúvidas pontuais.'
    },
    call_com_resumo: {
      title: 'Fechar toda call com resumo de 3 linhas',
      detail: 'Ao encerrar o alinhamento verbal, envie no chat o que foi decidido, o prazo e o próximo passo combinado.'
    },
    misto_combinado: {
      title: 'Registrar a versão final da entrega por escrito',
      detail: 'Após qualquer conversa informal, confirme a entrega esperada e o prazo em um único local visível para ambos.'
    }
  },
  reunioes: {
    pauta_previa: {
      title: 'Compartilhar pauta prévia e deixar câmera opcional',
      detail: 'Envie 2 ou 3 tópicos no convite da reunião e deixe explícito que abrir a câmera não é obrigatório.'
    },
    blocos_curtos: {
      title: 'Manter reuniões em blocos de até 30 minutos',
      detail: 'Agende com antecedência mínima e encerre definindo objetivamente quem faz o quê.'
    },
    sem_restricao: {
      title: 'Garantir objetivo explícito em cada convite',
      detail: 'Informe no título ou descrição do convite qual decisão precisa sair daquela reunião.'
    }
  },
  focoInterrupcoes: {
    blocos_assincronos: {
      title: 'Agrupar recados não urgentes e marcar urgência real',
      detail: 'Evite enviar apenas "oi, tudo bem?" sem contexto. Reúna dúvidas comuns em uma única mensagem e sinalize quando algo for realmente urgente.'
    },
    agenda_foco: {
      title: 'Respeitar os blocos de foco marcados na agenda',
      detail: 'Evite agendar chamadas em horários bloqueados para produção profunda e combine janelas de alinhamento.'
    },
    chat_aberto: {
      title: 'Abrir mensagens já com o assunto na primeira frase',
      detail: 'Informe tema, urgência e o que precisa logo na primeira mensagem para reduzir trocas fragmentadas.'
    }
  },
  feedback: {
    direto_escrito: {
      title: 'Dar feedback literal com exemplo prático por escrito',
      detail: 'Evite expressões vagas como "faltou capricho". Aponte exatamente o trecho, o motivo do ajuste e como deve ficar.'
    },
    um_a_um_calmo: {
      title: 'Conduzir feedbacks em 1:1 agendado com pauta',
      detail: 'Envie os pontos antes da conversa para que a pessoa possa processar com calma e responder com segurança.'
    },
    rapido_no_fluxo: {
      title: 'Fazer correções rápidas sempre com critério objetivo',
      detail: 'Mostre a referência esperada no momento do ajuste para evitar retrabalho no final da entrega.'
    }
  },
  prioridadeMudanca: {
    explicitar_troca: {
      title: 'Dizer o que sai da fila quando entra uma urgência',
      detail: 'Sempre que uma nova demanda urgente surgir, confirme explicitamente qual tarefa atual será pausada ou adiada.'
    },
    prazo_renegociado: {
      title: 'Renegociar prazos antes de confirmar nova demanda',
      detail: 'Revise junto com a pessoa o impacto no calendário antes de assumir novas datas.'
    },
    resumo_diario: {
      title: 'Confirmar a ordem das prioridades no início do ciclo',
      detail: 'Mantenha visível no começo do dia ou da sprint qual é a tarefa número 1, 2 e 3.'
    }
  }
});

const ONBOARDING_MILESTONES = Object.freeze([
  {
    period: '30 dias',
    focus: 'Alinhar o básico sem ruído',
    action: 'Validar o Acordo de Trabalho na primeira semana e confirmar se canal de demandas, pauta de reuniões e critérios de pronto estão explícitos.'
  },
  {
    period: '60 dias',
    focus: 'Ajustar ritmo e autonomia',
    action: 'Revisar quais combinações reduziram retrabalho ou cansaço e atualizar o link do acordo caso a rotina ou o projeto tenham mudado.'
  },
  {
    period: '90 dias',
    focus: 'Consolidar retenção e escala no time',
    action: 'Estender as boas práticas (pauta prévia, prioridade explícita e feedback objetivo) para toda a equipe, fortalecendo a permanência de longo prazo.'
  }
]);

export function buildManagerPlaybook(agreement) {
  const displayName = agreement.nome || 'Pessoa colaboradora';
  const roleLabel = agreement.papel ? ` (${agreement.papel})` : '';

  const actions = AGREEMENT_DIMENSIONS.map((dimension) => {
    const selectedOption = agreement[dimension.id];
    const mapped = MANAGER_ACTION_MAP[dimension.id]?.[selectedOption];
    return {
      dimensionId: dimension.id,
      dimensionLabel: dimension.label,
      preferenceLabel: findOptionLabel(dimension.id, selectedOption),
      title: mapped ? mapped.title : 'Alinhar combinação diretamente com a pessoa',
      detail: mapped ? mapped.detail : ''
    };
  });

  const topThreeWeekly = actions.slice(0, 3);

  const ritual1on1 = [
    'Pergunta 1: As demandas desta semana chegaram com prazo e critério de pronto explícitos?',
    'Pergunta 2: Alguma reunião, mensagem ou mudança de prioridade gerou desgaste evitável?',
    'Pergunta 3: Existe algum ajuste simples que podemos testar no nosso acordo na próxima semana?'
  ];

  return {
    headline: `Guia prático de parceria com ${displayName}${roleLabel}`,
    topThreeWeekly,
    allActions: actions,
    ritual1on1,
    milestones306090: ONBOARDING_MILESTONES,
    extraNote: agreement.notaExtra || ''
  };
}

export function formatAgreementPlainText(agreement) {
  const playbook = buildManagerPlaybook(agreement);
  const lines = [
    'ACORDO DE TRABALHO (SemEntrelinhas)',
    `${playbook.headline}`,
    ''
  ];

  playbook.allActions.forEach((item, index) => {
    lines.push(`${index + 1}. ${item.dimensionLabel}: ${item.preferenceLabel}`);
  });

  if (playbook.extraNote) {
    lines.push('');
    lines.push(`Observação adicional: ${playbook.extraNote}`);
  }

  lines.push('');
  lines.push('3 combinados práticos para a semana:');
  playbook.topThreeWeekly.forEach((item, index) => {
    lines.push(`- ${index + 1}) ${item.title}: ${item.detail}`);
  });

  return lines.join('\n');
}
