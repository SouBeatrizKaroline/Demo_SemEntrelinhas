/**
 * Ponto de entrada da aplicação AcordoClaro.
 * Coordena roteamento via URL hash, store central e renderização acessível das abas.
 */

import { decodeAgreement } from './domain/agreementCodec.js';
import { createStore } from './state/store.js';
import { renderSensoryBar } from './ui/sensoryBar.js';
import { mountAgreementView } from './ui/agreementView.js';
import { renderManagerView } from './ui/managerView.js';
import { mountDemandView } from './ui/demandView.js';

function parseHashLocation(hashString) {
  const clean = (hashString || '').replace(/^#/, '');
  const [rawRoute, queryString] = clean.split('?');
  const route = ['acordo', 'gestor', 'tradutor'].includes(rawRoute) ? rawRoute : 'acordo';
  const params = new URLSearchParams(queryString || '');
  return {
    route,
    agreementToken: params.get('a') || ''
  };
}

function bootstrap() {
  const store = createStore();

  const sensoryContainer = document.getElementById('barra-sensorial');
  const panels = {
    acordo: document.getElementById('painel-acordo'),
    gestor: document.getElementById('painel-gestor'),
    tradutor: document.getElementById('painel-tradutor')
  };
  const tabs = Array.from(document.querySelectorAll('.nav-tab'));

  const navigate = (route) => {
    if (route === 'gestor' && store.getState().sharedAgreement) {
      store.setRoute('gestor');
      return;
    }
    window.location.hash = `#${route}`;
    store.setRoute(route);
  };

  const agreementView = mountAgreementView(panels.acordo, store, (currentAgreement) => {
    store.setSharedAgreement(currentAgreement, '');
    store.setRoute('gestor');
    window.history.replaceState(null, '', '#gestor');
  });

  const demandView = mountDemandView(panels.tradutor, store);

  function syncTabsAndPanels(state) {
    for (const tab of tabs) {
      const isSelected = tab.dataset.route === state.route;
      tab.setAttribute('aria-selected', String(isSelected));
    }

    for (const [routeKey, panel] of Object.entries(panels)) {
      panel.hidden = routeKey !== state.route;
    }
  }

  function renderAll(state) {
    renderSensoryBar(sensoryContainer, store);
    syncTabsAndPanels(state);
    agreementView.update(state);
    demandView.update(state);
    renderManagerView(panels.gestor, store, () => {
      store.setSharedAgreement(null, '');
      navigate('acordo');
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      if (tab.dataset.route === 'acordo') {
        store.setSharedAgreement(null, '');
      }
      navigate(tab.dataset.route);
    });
  });

  function applyHashFromUrl() {
    const { route, agreementToken } = parseHashLocation(window.location.hash);
    if (agreementToken) {
      const decoded = decodeAgreement(agreementToken);
      if (decoded.ok) {
        store.setSharedAgreement(decoded.data, '');
      } else {
        store.setSharedAgreement(null, decoded.error);
      }
    }
    store.setRoute(route);
  }

  store.subscribe(renderAll);
  window.addEventListener('hashchange', applyHashFromUrl);

  applyHashFromUrl();
  renderAll(store.getState());
}

document.addEventListener('DOMContentLoaded', bootstrap);
