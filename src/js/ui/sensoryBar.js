/**
 * Barra de Conforto Sensorial: alterna tema visual, tamanho de fonte e movimento reduzido.
 */

import { el, announce } from './dom.js';

export function applySensoryAttributes(sensory) {
  document.body.setAttribute('data-theme', sensory.theme);
  document.body.setAttribute('data-font', sensory.font);
  document.body.setAttribute('data-motion', sensory.motion);
}

export function renderSensoryBar(container, store) {
  const { sensory } = store.getState();
  applySensoryAttributes(sensory);

  container.replaceChildren();

  const label = el('span', { className: 'sensory-label', textContent: 'Conforto visual:' });

  const themes = [
    { id: 'calm', label: 'Modo calmo' },
    { id: 'high-contrast', label: 'Alto contraste' },
    { id: 'dark-calm', label: 'Escuro suave' }
  ];

  const themeButtons = themes.map((item) =>
    el('button', {
      type: 'button',
      className: 'pill-btn',
      'aria-pressed': String(sensory.theme === item.id),
      textContent: item.label,
      onClick: () => {
        store.updateSensory({ theme: item.id });
        announce(`Tema alterado para ${item.label}.`);
      }
    })
  );

  const fontButton = el('button', {
    type: 'button',
    className: 'pill-btn',
    'aria-pressed': String(sensory.font === 'large'),
    textContent: sensory.font === 'large' ? 'Fonte: Grande' : 'Fonte: Padrão',
    onClick: () => {
      const nextFont = sensory.font === 'large' ? 'normal' : 'large';
      store.updateSensory({ font: nextFont });
      announce(nextFont === 'large' ? 'Tamanho da fonte aumentado.' : 'Tamanho da fonte restaurado.');
    }
  });

  container.append(label, ...themeButtons, fontButton);
}
