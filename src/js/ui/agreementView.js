/**
 * Tela 1: Meu Acordo de Trabalho.
 * Montagem em 1 minuto, foco preservado durante digitação e link compartilhável privado.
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
    el('h2', { textContent: '1. Meu Acordo de Trabalho' }),
    el('p', {
      textContent: 'Escolha como você produz melhor no dia a dia. Sem perguntas médicas, sem login e sem cadastro em servidor: você decide com quem compartilhar o link.'
    })
  ]);

  const shareUrlBox = el('div', {
    className: 'output-box',
    'aria-label': 'Link compartilhável do acordo'
  });
  const weeklyList = el('ol', { className: 'action-list' });
  const feedbackBanner = el('div', { className: 'notice notice-ok', hidden: true });

  const showFeedback = (message) => {
    feedbackBanner.hidden = false;
    feedbackBanner.textContent = message;
    announce(message);
  };

  function syncOutputs(currentAgreement) {
    const shareUrl = buildShareUrl(currentAgreement);
    const playbook = buildManagerPlaybook(currentAgreement);
    shareUrlBox.textContent = shareUrl;
    weeklyList.replaceChildren(
      ...playbook.topThreeWeekly.map((item) =>
        el('li', {}, [
          el('strong', { textContent: `${item.title}: ` }),
          item.detail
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
    placeholder: 'Ex.: Desenvolvimento, Design, Produto, Equipe Infinito',
    value: agreement.papel,
    onInput: (event) => store.updateAgreementField('papel', event.target.value)
  });

  const formCard = el('div', { className: 'card' }, [
    el('h3', { textContent: 'Identificação opcional e combinados operacionais' }),
    el('div', { className: 'field-group' }, [
      el('label', { className: 'field-label', for: 'campo-nome', textContent: 'Seu nome ou apelido (opcional)' }),
      nameInput
    ]),
    el('div', { className: 'field-group' }, [
      el('label', { className: 'field-label', for: 'campo-papel', textContent: 'Seu papel ou equipe (opcional)' }),
      roleInput
    ])
  ]);

  const radioMap = new Map();

  for (const dimension of AGREEMENT_DIMENSIONS) {
    const fieldset = el('fieldset', { className: 'field-group', style: 'border: 0; padding: 0;' }, [
      el('legend', { className: 'field-label', textContent: dimension.label }),
      el('span', { className: 'field-hint', textContent: dimension.hint })
    ]);

    const optionsWrap = el('div', { className: 'option-list' });
    const radiosForDimension = [];

    for (const option of dimension.options) {
      const inputId = `${dimension.id}-${option.id}`;
      const radio = el('input', {
        id: inputId,
        type: 'radio',
        name: dimension.id,
        value: option.id,
        checked: agreement[dimension.id] === option.id,
        onChange: () => store.updateAgreementField(dimension.id, option.id)
      });

      radiosForDimension.push(radio);
      optionsWrap.appendChild(
        el('label', { className: 'option-item', for: inputId }, [
          radio,
          el('span', { textContent: option.label })
        ])
      );
    }

    radioMap.set(dimension.id, radiosForDimension);
    fieldset.appendChild(optionsWrap);
    formCard.appendChild(fieldset);
  }

  const noteInput = el('textarea', {
    id: 'campo-nota',
    className: 'text-area',
    maxlength: '280',
    placeholder: 'Ex.: Entre 9h e 11h costumo focar em tarefas técnicas sem reuniões.',
    onInput: (event) => store.updateAgreementField('notaExtra', event.target.value)
  }, agreement.notaExtra);

  formCard.appendChild(
    el('div', { className: 'field-group' }, [
      el('label', { className: 'field-label', for: 'campo-nota', textContent: 'Observação adicional opcional (ex.: horário de melhor foco)' }),
      noteInput
    ])
  );

  const previewCard = el('div', { className: 'card' }, [
    el('h3', { textContent: 'Seu link privado para compartilhar' }),
    el('p', {
      className: 'field-hint',
      textContent: 'Este link guarda suas preferências apenas no próprio endereço. Ao abrir, seu gestor ou colega vê 3 microações práticas para trabalhar bem com você.'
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
          for (const [dimId, radios] of radioMap.entries()) {
            radios.forEach((r) => {
              r.checked = r.value === resetData[dimId];
            });
          }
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
    el('div', {}, [previewCard, weeklyPreview])
  ]);

  container.replaceChildren(intro, layout);
  syncOutputs(agreement);

  return {
    update(state) {
      syncOutputs(state.agreement);
    }
  };
}
