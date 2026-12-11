/**
 * Tela 2: Visão do Gestor e Equipe.
 * Traduz o link compartilhado em 3 microações práticas em cartões, roteiro de 1:1 e grade 30/60/90 dias.
 */

import { buildManagerPlaybook, formatAgreementPlainText } from '../domain/managerTranslator.js';
import { el, copyToClipboard, announce } from './dom.js';

export function renderManagerView(container, store, onGoToAgreement) {
  const { agreement, sharedAgreement, sharedError } = store.getState();
  const activeAgreement = sharedAgreement || agreement;
  const isFromSharedLink = Boolean(sharedAgreement);
  const playbook = buildManagerPlaybook(activeAgreement);

  const intro = el('div', { className: 'panel-intro' }, [
    el('div', { className: 'panel-intro-copy' }, [
      el('span', { className: 'eyebrow', textContent: 'Passo 2 de 3 · Liderança sem adivinhação' }),
      el('h2', { textContent: playbook.headline }),
      el('p', {
        textContent: 'Resumo operacional pronto para aplicar na rotina dos primeiros 90 dias, fortalecendo previsibilidade, segurança psicológica e retenção.'
      })
    ]),
    el('img', {
      src: './assets/mascote.svg',
      alt: 'Mascote do SemEntrelinhas',
      width: '108',
      height: '108',
      style: 'flex-shrink: 0;'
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

  const topThreeCard = el('div', { className: 'card card-accent' }, [
    el('h3', { textContent: '3 microações semanais de maior impacto' }),
    el('p', {
      className: 'field-hint',
      textContent: 'Comece por estes 3 hábitos simples de gestão nesta semana:'
    }),
    el('ol', { className: 'numbered-cards' }, playbook.topThreeWeekly.map((item, idx) =>
      el('li', { className: 'numbered-card' }, [
        el('span', { className: 'step-badge', 'aria-hidden': 'true', textContent: String(idx + 1) }),
        el('div', { className: 'numbered-card-body' }, [
          el('strong', { textContent: item.title }),
          el('p', { textContent: item.detail })
        ])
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

  const ritualCard = el('div', { className: 'card' }, [
    el('h3', { textContent: 'Roteiro de check-in semanal (5 minutos)' }),
    el('p', {
      className: 'field-hint',
      textContent: 'Use estas 3 perguntas literais no 1:1 para manter o acordo vivo sem desgaste:'
    }),
    el('ul', { className: 'summary-list' }, playbook.ritual1on1.map((q) => el('li', { textContent: q })))
  ]);

  const detailsCard = el('div', { className: 'card' }, [
    el('h3', { textContent: 'Todos os 5 combinados registrados' }),
    el('ul', { className: 'summary-list' }, playbook.allActions.map((item) =>
      el('li', {}, [
        el('strong', { textContent: `${item.dimensionLabel}: ` }),
        `${item.preferenceLabel}.`
      ])
    ))
  ]);

  if (playbook.extraNote) {
    detailsCard.appendChild(
      el('div', { className: 'notice notice-ok', style: 'margin-top: 0.75rem; margin-bottom: 0;' }, [
        el('strong', { textContent: 'Observação adicional da pessoa: ' }),
        playbook.extraNote
      ])
    );
  }

  const milestonesSection = el('div', { className: 'card' }, [
    el('h3', { textContent: 'Trilha de retenção nos primeiros 90 dias' }),
    el('p', {
      className: 'field-hint',
      textContent: 'Marcos objetivos para acompanhar a adaptação sem depender de adivinhação:'
    }),
    el('div', { className: 'milestones-grid' }, playbook.milestones306090.map((m) =>
      el('article', { className: 'milestone-card' }, [
        el('span', { className: 'milestone-tag', textContent: m.period }),
        el('h4', { textContent: m.focus }),
        el('p', { textContent: m.action })
      ])
    ))
  ]);

  const topGrid = el('div', { className: 'grid-two-equal' }, [
    topThreeCard,
    el('div', {}, [ritualCard, detailsCard])
  ]);

  container.replaceChildren(intro, ...notices, topGrid, milestonesSection);
}
