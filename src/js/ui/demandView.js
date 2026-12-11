/**
 * Tela 3: Tradutor de Demandas.
 * Analisa mensagens de trabalho localmente com medidor de objetividade, chips destacados e resposta pronta.
 */

import { SAMPLE_DEMANDS, analyzeDemand } from '../domain/demandTranslator.js';
import { el, copyToClipboard, announce } from './dom.js';

export function mountDemandView(container, store) {
  const intro = el('div', { className: 'panel-intro' }, [
    el('div', { className: 'panel-intro-copy' }, [
      el('span', { className: 'eyebrow', textContent: 'Passo 3 de 3 · Motor linguístico local' }),
      el('h2', { textContent: 'Tradutor de Demandas Sem Entrelinhas' }),
      el('p', {
        textContent: 'Cole uma mensagem vaga de trabalho ou clique em um dos 4 exemplos reais. O motor local aponta subtextos, organiza passos literais e sugere uma resposta educada e direta.'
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
        className: 'example-btn',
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
    el('p', { className: 'field-hint', textContent: 'Teste rápido com situações reais de diferentes áreas:' }),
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
            textContent: 'Clique em um dos 4 exemplos ao lado ou cole uma mensagem real para ver o índice de objetividade, os trechos ambíguos e a resposta pronta.'
          })
        ])
      );
      return;
    }

    const isWarn = result.clarityScore < 85;

    const scorePanel = el('div', { className: 'score-panel' }, [
      el('div', { className: 'score-header' }, [
        el('span', { className: 'field-label', style: 'margin: 0;', textContent: 'Índice de objetividade' }),
        el('span', { className: 'score-value', textContent: `${result.clarityScore}/100` })
      ]),
      el('div', { className: 'score-track', role: 'progressbar', 'aria-valuenow': String(result.clarityScore), 'aria-valuemin': '0', 'aria-valuemax': '100' }, [
        el('div', {
          className: isWarn ? 'score-fill is-warn' : 'score-fill',
          style: `width: ${result.clarityScore}%;`
        })
      ]),
      el('p', { className: 'score-caption', textContent: result.clarityLabel })
    ]);

    const findingsList = result.findings.length > 0
      ? el('ul', { className: 'finding-list' }, result.findings.map((item) =>
          el('li', {}, [
            el('strong', { textContent: `${item.label}:` }),
            el('span', { className: 'term-chip', textContent: item.matchedTerm })
          ])
        ))
      : el('div', { className: 'notice notice-ok', textContent: 'Nenhuma entrelinha crítica detectada nesta mensagem.' });

    const stepsList = el('ol', { className: 'action-list' }, result.steps.map((step) => el('li', { textContent: step })));

    const copyBanner = el('div', { className: 'notice notice-ok', hidden: true });

    const replyCard = el('div', { className: 'card card-accent' }, [
      el('h3', { textContent: 'Resposta direta sugerida para enviar' }),
      el('div', { className: 'reply-box', textContent: result.replyDraft }),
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
      scorePanel,
      el('h3', { textContent: 'Pontos ambíguos encontrados' }),
      findingsList,
      el('h3', { textContent: 'Passos literais extraídos' }),
      stepsList
    ]);

    resultsColumn.append(analysisCard, replyCard);
  }

  const layout = el('div', { className: 'grid-two-equal' }, [inputCard, resultsColumn]);
  container.replaceChildren(intro, layout);
  renderAnalysis(store.getState().demandInput);

  return {
    update(state) {
      renderAnalysis(state.demandInput);
    }
  };
}
