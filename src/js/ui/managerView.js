/**
 * Tela 2: Visão do Gestor e Equipe.
 * Traduz o link compartilhado em 3 microações práticas semanais, roteiro de 1:1 e marcos de 30/60/90 dias.
 */

import { buildManagerPlaybook, formatAgreementPlainText } from '../domain/managerTranslator.js';
import { el, copyToClipboard, announce } from './dom.js';

export function renderManagerView(container, store, onGoToAgreement) {
  const { agreement, sharedAgreement, sharedError } = store.getState();
  const activeAgreement = sharedAgreement || agreement;
  const isFromSharedLink = Boolean(sharedAgreement);
  const playbook = buildManagerPlaybook(activeAgreement);

  const intro = el('div', { className: 'panel-intro' }, [
    el('h2', { textContent: '2. Visão do Gestor e Equipe' }),
    el('p', {
      textContent: 'Resumo operacional para lideranças e colegas aplicarem na prática nos primeiros 90 dias, com foco em objetividade nos combinados, previsibilidade e retenção.'
    })
  ]);

  const notices = [];
  if (sharedError) {
    notices.push(el('div', { className: 'notice notice-warn', textContent: sharedError }));
  } else if (isFromSharedLink) {
    notices.push(
      el('div', {
        className: 'notice notice-ok',
        textContent: 'Você está visualizando um Acordo de Trabalho recebido via link compartilhado.'
      })
    );
  } else {
    notices.push(
      el('div', {
        className: 'notice notice-ok',
        textContent: 'Prévia baseada no acordo montado na aba 1. Quando receber um link de outra pessoa, os combinados dela aparecerão automaticamente aqui.'
      })
    );
  }

  const copyFeedback = el('div', { className: 'notice notice-ok', hidden: true });

  const topThreeCard = el('div', { className: 'card' }, [
    el('h3', { textContent: playbook.headline }),
    el('p', {
      className: 'field-hint',
      textContent: 'Comece aplicando estas 3 microações semanais de maior impacto:'
    }),
    el('ol', { className: 'action-list' }, playbook.topThreeWeekly.map((item) =>
      el('li', {}, [
        el('strong', { textContent: `${item.title}: ` }),
        item.detail
      ])
    )),
    copyFeedback,
    el('div', { className: 'actions-row' }, [
      el('button', {
        type: 'button',
        className: 'btn btn-primary',
        textContent: 'Copiar guia para o 1:1',
        onClick: async () => {
          await copyToClipboard(formatAgreementPlainText(activeAgreement));
          copyFeedback.hidden = false;
          copyFeedback.textContent = 'Guia prático copiado! Cole na pauta do próximo 1:1 ou no canal da equipe.';
          announce('Guia prático copiado.');
        }
      }),
      el('button', {
        type: 'button',
        className: 'btn',
        textContent: 'Editar ou criar meu acordo',
        onClick: onGoToAgreement
      })
    ])
  ]);

  const fullListItems = playbook.allActions.map((item) =>
    el('li', {}, [
      el('strong', { textContent: `${item.dimensionLabel}: ` }),
      `${item.preferenceLabel}. `,
      el('span', { className: 'field-hint', textContent: `Ação sugerida: ${item.title}.` })
    ])
  );

  const detailsCard = el('div', { className: 'card' }, [
    el('h3', { textContent: 'Todos os combinados registrados' }),
    el('ul', { className: 'summary-list' }, fullListItems)
  ]);

  if (playbook.extraNote) {
    detailsCard.appendChild(
      el('div', { className: 'notice notice-ok' }, [
        el('strong', { textContent: 'Observação adicional da pessoa: ' }),
        playbook.extraNote
      ])
    );
  }

  const ritualCard = el('div', { className: 'card' }, [
    el('h3', { textContent: 'Roteiro de check-in semanal (5 minutos)' }),
    el('p', {
      className: 'field-hint',
      textContent: 'Use estas 3 perguntas literais no 1:1 para manter o acordo vivo sem desgaste:'
    }),
    el('ul', { className: 'summary-list' }, playbook.ritual1on1.map((q) => el('li', { textContent: q })))
  ]);

  const milestonesCard = el('div', { className: 'card' }, [
    el('h3', { textContent: 'Checklist de retenção (30, 60 e 90 dias)' }),
    el('p', {
      className: 'field-hint',
      textContent: 'Marcos objetivos para acompanhar a adaptação sem depender de adivinhação:'
    }),
    el('ul', { className: 'summary-list' }, playbook.milestones306090.map((m) =>
      el('li', {}, [
        el('strong', { textContent: `${m.period} (${m.focus}): ` }),
        m.action
      ])
    ))
  ]);

  const layout = el('div', { className: 'grid-two' }, [
    el('div', {}, [topThreeCard, detailsCard]),
    el('div', {}, [ritualCard, milestonesCard])
  ]);

  container.replaceChildren(intro, ...notices, layout);
}
