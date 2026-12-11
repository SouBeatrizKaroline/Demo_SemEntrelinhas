/**
 * Tela 1: Meu Acordo de Trabalho.
 * Montagem em 1 minuto, cartões com destaque visual na seleção e prévia fixa ao lado.
 */

import { AGREEMENT_DIMENSIONS } from '../domain/agreementSchema.js';
import { encodeAgreement } from '../domain/agreementCodec.js';
import { buildManagerPlaybook, formatAgreementPlainText } from '../domain/managerTranslator.js';
import { el, copyToClipboard, announce } from './dom.js';

function buildShareUrl(agreement) {
  const token = encodeAgreement(agreement);
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  return `${baseUrl}#gestor?a=${token}`;
}

export function mountAgreementView(container, store, onOpenManagerPreview) {
  const { agreement } = store.getState();

  const intro = el('div', { className: 'panel-intro' }, [
    el('div', { className: 'panel-intro-copy' }, [
      el('span', { className: 'eyebrow', textContent: 'Passo 1 de 3 · Primeiros 90 dias' }),
      el('h2', { textContent: 'Monte seu Acordo de Trabalho em 1 minuto' }),
      el('p', {
        textContent: 'Defina combinados práticos de comunicação, reuniões e foco sem precisar expor diagnóstico médico. Você escolhe se e com quem compartilhar o link.'
      }),
      el('div', { className: 'trust-pills', style: 'margin-top: 0.9rem;' }, [
        el('span', { className: 'trust-pill', textContent: 'Sem diagnóstico médico' }),
        el('span', { className: 'trust-pill', textContent: 'Zero servidor (LGPD)' }),
        el('span', { className: 'trust-pill', textContent: 'Pronto para Teams, Slack ou WhatsApp' })
      ])
    ]),
    el('img', {
      src: './assets/mascote.svg',
      alt: 'Mascote do SemEntrelinhas: capivara calma com fone de conforto sensorial segurando um cartão de combinados literais',
      width: '124',
      height: '124',
      style: 'flex-shrink: 0;'
    })
  ]);

  const shareUrlBox = el('div', {
    className: 'output-box',
    'aria-label': 'Link compartilhável do acordo'
  });
  const weeklyList = el('ol', { className: 'numbered-cards' });
  const feedbackBanner = el('div', { className: 'notice notice-ok', hidden: true });

  const showFeedback = (message) => {
    feedbackBanner.hidden = false;
    feedbackBanner.textContent = message;
    announce(message);
  };

  const optionLabelMap = new Map();

  function syncOutputs(currentAgreement) {
    const shareUrl = buildShareUrl(currentAgreement);
    const playbook = buildManagerPlaybook(currentAgreement);
    shareUrlBox.textContent = shareUrl;

    for (const [dimId, labelEntries] of optionLabelMap.entries()) {
      for (const { optionId, labelNode, radio } of labelEntries) {
        const isSelected = currentAgreement[dimId] === optionId;
        radio.checked = isSelected;
        labelNode.classList.toggle('is-selected', isSelected);
      }
    }

    weeklyList.replaceChildren(
      ...playbook.topThreeWeekly.map((item, idx) =>
        el('li', { className: 'numbered-card' }, [
          el('span', { className: 'step-badge', 'aria-hidden': 'true', textContent: String(idx + 1) }),
          el('div', { className: 'numbered-card-body' }, [
            el('strong', { textContent: item.title }),
            el('p', { textContent: item.detail })
          ])
        ])
      )
    );
  }

  const nameInput = el('input', {
    id: 'campo-nome',
    type: 'text',
    className: 'text-input',
    maxlength: '160',
    placeholder: 'Ex.: Beatriz, Jefferson, Ana',
    value: agreement.nome,
    onInput: (event) => store.updateAgreementField('nome', event.target.value)
  });

  const roleInput = el('input', {
    id: 'campo-papel',
    type: 'text',
    className: 'text-input',
    maxlength: '160',
    placeholder: 'Ex.: Produto, Financeiro, Dev, Equipe Infinito',
    value: agreement.papel,
    onInput: (event) => store.updateAgreementField('papel', event.target.value)
  });

  const formCard = el('div', { className: 'card' }, [
    el('h3', { textContent: 'Identificação opcional e combinados operacionais' }),
    el('p', {
      className: 'field-hint',
      textContent: 'Todas as opções abaixo descrevem apenas preferências de rotina de trabalho.'
    }),
    el('div', { className: 'field-row' }, [
      el('div', { className: 'field-group field-group-plain' }, [
        el('label', { className: 'field-label', for: 'campo-nome', textContent: 'Seu nome ou apelido (opcional)' }),
        nameInput
      ]),
      el('div', { className: 'field-group field-group-plain' }, [
        el('label', { className: 'field-label', for: 'campo-papel', textContent: 'Seu papel ou equipe (opcional)' }),
        roleInput
      ])
    ])
  ]);

  for (const dimension of AGREEMENT_DIMENSIONS) {
    const fieldset = el('fieldset', { className: 'field-group', style: 'border: 0; padding: 0;' }, [
      el('legend', { className: 'field-label', textContent: dimension.label }),
      el('span', { className: 'field-hint', textContent: dimension.hint })
    ]);

    const optionsWrap = el('div', { className: 'option-list' });
    const entries = [];

    for (const option of dimension.options) {
      const inputId = `${dimension.id}-${option.id}`;
      const isSelected = agreement[dimension.id] === option.id;
      const radio = el('input', {
        id: inputId,
        type: 'radio',
        name: dimension.id,
        value: option.id,
        checked: isSelected,
        onChange: () => store.updateAgreementField(dimension.id, option.id)
      });

      const labelNode = el('label', {
        className: isSelected ? 'option-item is-selected' : 'option-item',
        for: inputId
      }, [
        radio,
        el('span', { textContent: option.label })
      ]);

      entries.push({ optionId: option.id, labelNode, radio });
      optionsWrap.appendChild(labelNode);
    }

    optionLabelMap.set(dimension.id, entries);
    fieldset.appendChild(optionsWrap);
    formCard.appendChild(fieldset);
  }

  const noteInput = el('textarea', {
    id: 'campo-nota',
    className: 'text-area',
    maxlength: '280',
    placeholder: 'Ex.: Entre 9h e 11h costumo focar em tarefas complexas sem reuniões.',
    onInput: (event) => store.updateAgreementField('notaExtra', event.target.value)
  }, agreement.notaExtra);

  formCard.appendChild(
    el('div', { className: 'field-group' }, [
      el('label', { className: 'field-label', for: 'campo-nota', textContent: 'Observação adicional opcional (ex.: horário de melhor foco)' }),
      noteInput
    ])
  );

  const previewCard = el('div', { className: 'card card-accent' }, [
    el('h3', { textContent: 'Seu link privado para compartilhar' }),
    el('p', {
      className: 'field-hint',
      textContent: 'Suas escolhas ficam codificadas somente no endereço abaixo. Ao abrir, quem trabalha com você vê 3 microações práticas.'
    }),
    shareUrlBox,
    feedbackBanner,
    el('div', { className: 'actions-row' }, [
      el('button', {
        type: 'button',
        className: 'btn btn-primary',
        textContent: 'Copiar link do acordo',
        onClick: async () => {
          const url = buildShareUrl(store.getState().agreement);
          await copyToClipboard(url);
          showFeedback('Link copiado! Você já pode enviar no WhatsApp, Teams ou Slack.');
        }
      }),
      el('button', {
        type: 'button',
        className: 'btn',
        textContent: 'Copiar resumo em texto',
        onClick: async () => {
          await copyToClipboard(formatAgreementPlainText(store.getState().agreement));
          showFeedback('Resumo em texto copiado para a área de transferência.');
        }
      }),
      el('button', {
        type: 'button',
        className: 'btn',
        textContent: 'Abrir como gestor',
        onClick: () => onOpenManagerPreview(store.getState().agreement)
      }),
      el('button', {
        type: 'button',
        className: 'btn',
        textContent: 'Restaurar seleção inicial',
        onClick: () => {
          store.resetAgreement();
          const resetData = store.getState().agreement;
          nameInput.value = resetData.nome;
          roleInput.value = resetData.papel;
          noteInput.value = resetData.notaExtra;
          showFeedback('Preferências restauradas para a seleção inicial.');
        }
      })
    ])
  ]);

  const weeklyPreview = el('div', { className: 'card' }, [
    el('h3', { textContent: 'Prévia: 3 combinados semanais gerados' }),
    weeklyList
  ]);

  const layout = el('div', { className: 'grid-two' }, [
    formCard,
    el('div', { className: 'sticky-col' }, [previewCard, weeklyPreview])
  ]);

  container.replaceChildren(intro, layout);
  syncOutputs(agreement);

  return {
    update(state) {
      syncOutputs(state.agreement);
    }
  };
}
