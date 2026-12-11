/**
 * Gerenciador de estado previsível (pub/sub) com persistência local opcional.
 * Nenhum dado sai do navegador do usuário.
 */

import { createDefaultAgreement } from '../domain/agreementSchema.js';
import { sanitizeAgreement } from '../domain/agreementCodec.js';

const STORAGE_KEY = 'acordoclaro_state_v1';

const DEFAULT_SENSORY = Object.freeze({
  theme: 'calm',
  font: 'normal',
  motion: 'reduced'
});

function loadPersistedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      agreement: sanitizeAgreement(parsed.agreement),
      sensory: {
        theme: ['calm', 'high-contrast', 'dark-calm'].includes(parsed.sensory?.theme)
          ? parsed.sensory.theme
          : DEFAULT_SENSORY.theme,
        font: ['normal', 'large'].includes(parsed.sensory?.font)
          ? parsed.sensory.font
          : DEFAULT_SENSORY.font,
        motion: ['reduced', 'standard'].includes(parsed.sensory?.motion)
          ? parsed.sensory.motion
          : DEFAULT_SENSORY.motion
      }
    };
  } catch {
    return null;
  }
}

export function createStore() {
  const persisted = typeof window !== 'undefined' ? loadPersistedState() : null;

  let state = {
    route: 'acordo',
    agreement: persisted ? persisted.agreement : createDefaultAgreement(),
    sharedAgreement: null,
    sharedError: '',
    demandInput: '',
    sensory: persisted ? persisted.sensory : { ...DEFAULT_SENSORY }
  };

  const listeners = new Set();

  function persist() {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          agreement: state.agreement,
          sensory: state.sensory
        })
      );
    } catch {
      // Ignora silenciosamente se o navegador bloquear localStorage
    }
  }

  function notify() {
    for (const listener of listeners) {
      listener(state);
    }
  }

  return {
    getState() {
      return state;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setRoute(route) {
      if (!['acordo', 'gestor', 'tradutor'].includes(route)) return;
      state = { ...state, route };
      notify();
    },
    updateAgreementField(field, value) {
      state = {
        ...state,
        agreement: sanitizeAgreement({ ...state.agreement, [field]: value })
      };
      persist();
      notify();
    },
    resetAgreement() {
      state = {
        ...state,
        agreement: createDefaultAgreement()
      };
      persist();
      notify();
    },
    setSharedAgreement(agreement, errorMessage = '') {
      state = {
        ...state,
        sharedAgreement: agreement,
        sharedError: errorMessage
      };
      notify();
    },
    setDemandInput(text) {
      state = {
        ...state,
        demandInput: text
      };
      notify();
    },
    updateSensory(partial) {
      state = {
        ...state,
        sensory: { ...state.sensory, ...partial }
      };
      persist();
      notify();
    }
  };
}
