/**
 * Tela 3: Tradutor de Demandas.
 * Analisa mensagens de trabalho localmente, identifica ambiguidades e gera perguntas diretas.
 */

import { SAMPLE_DEMANDS, analyzeDemand } from '../domain/demandTranslator.js';
import { el, copyToClipboard, announce } from './dom.js';

export function mountDemandView(container, store) {
  const intro = el('div', { className: 'panel-intro' }, [
    el('h2', { textContent: '3. Tradutor de Demandas' }),
    el('p', {
      textContent: 'Cole uma mensagem vaga de trabalho (ou teste um exemplo real). O motor local identifica pontos ambíguos, separa passos literais e monta uma resposta educada e direta.'
    })
  ]);

  const textArea = el('textarea', {
    id: 'campo-demanda',
    className: 'text-area',
    rows: '6',
    placeholder: 'Ex.: Oi, dá uma olhada naquela planilha pra ontem e dá uma melhorada nela...',
    onInput: (event) => store.setDemandInput(event.target.value)
  }, store.getState().demandInput);

  const exampleChips = el(
    'div',
    { className: 'example-chips' },
    SAMPLE_DEMANDS.map((sample) =>
      el('button', {
        type: 'button',
        className: 'pill-btn',
        textContent: sample.label,
        onClick: () => {
          textArea.value = sample.text;
          store.setDemandInput(sample.text);
          announce(`Exemplo carregado: ${sample.label}.`);
        }
      })
    )
  );

  const inputCard = el('div', { className: 'card' }, [
    el('h3', { textContent: 'Mensagem ou pedido recebido' }),
    el('p', { className: 'field-hint', textContent: 'Teste rápido com mensagens comuns do dia a dia:' }),
    exampleChips,
    el('label', { className: 'field-label', for: 'campo-demanda', textContent: 'Texto da demanda' }),
    textArea,
    el('div', { className: 'actions-row' }, [
      el('button', {
        type: 'button',
        className: 'btn',
        textContent: 'Limpar texto',
        onClick: () => {
          textArea.value = '';
          store.setDemandInput('');
          announce('Campo de demanda limpo.');
        }
      })
    ])
  ]);

  const resultsColumn = el('div');

  function renderAnalysis(rawText) {
    const result = analyzeDemand(rawText);
    resultsColumn.replaceChildren();

    if (result.isEmpty) {
      resultsColumn.appendChild(
        el('div', { className: 'card' }, [
          el('h3', { textContent: 'Resultado da análise literal' }),
          el('p', {
            className: 'field-hint',
            textContent: 'Clique em um dos 4 exemplos ao lado ou cole uma mensagem real para ver os pontos ambíguos, os passos objetivos e a resposta pronta.'
          })
        ])
      );
      return;
    }

    const scoreNoticeClass = result.clarityScore >= 85 ? 'notice notice-ok' : 'notice notice-warn';

    const findingsList = result.findings.length > 0
      ? el('ul', { className: 'summary-list' }, result.findings.map((item) =>
          el('li', {}, [
            el('strong', { textContent: `${item.label}: ` }),
            `trecho detectado "${item.matchedTerm}".`
          ])
        ))
      : el('p', { textContent: 'Nenhuma ambiguidade crítica detectada nesta mensagem.' });

    const stepsList = el('ol', { className: 'action-list' }, result.steps.map((step) => el('li', { textContent: step })));

    const copyBanner = el('div', { className: 'notice notice-ok', hidden: true });

    const replyCard = el('div', { className: 'card' }, [
      el('h3', { textContent: 'Resposta direta sugerida para enviar' }),
      el('div', { className: 'output-box', style: 'white-space: pre-wrap;', textContent: result.replyDraft }),
      copyBanner,
      el('div', { className: 'actions-row' }, [
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          textContent: 'Copiar resposta direta',
          onClick: async () => {
            await copyToClipboard(result.replyDraft);
            copyBanner.hidden = false;
            copyBanner.textContent = 'Resposta copiada! Agora basta colar no chat ou e-mail.';
            announce('Resposta direta copiada.');
          }
        })
      ])
    ]);

    const analysisCard = el('div', { className: 'card' }, [
      el('h3', { textContent: 'Diagnóstico de objetividade' }),
      el('div', { className: scoreNoticeClass }, [
        el('strong', { textContent: `Índice de objetividade: ${result.clarityScore}/100 | ` }),
        result.clarityLabel
      ]),
      el('h3', { textContent: 'Pontos ambíguos encontrados' }),
      findingsList,
      el('h3', { textContent: 'Passos literais extraídos' }),
      stepsList
    ]);

    resultsColumn.append(analysisCard, replyCard);
  }

  const layout = el('div', { className: 'grid-two' }, [inputCard, resultsColumn]);
  container.replaceChildren(intro, layout);
  renderAnalysis(store.getState().demandInput);

  return {
    update(state) {
      renderAnalysis(state.demandInput);
    }
  };
}
