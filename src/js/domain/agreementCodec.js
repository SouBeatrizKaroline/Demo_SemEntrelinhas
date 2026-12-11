/**
 * Serialização e desserialização segura do Acordo de Trabalho em Base64URL.
 * Permite compartilhar o acordo via link sem banco de dados ou envio ao servidor.
 */

import { AGREEMENT_DIMENSIONS, createInitialAgreement } from './agreementSchema.js';

const MAX_TEXT_LENGTH = 160;
const MAX_NOTE_LENGTH = 280;

function sanitizeText(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function isValidOption(dimensionId, optionId) {
  const dimension = AGREEMENT_DIMENSIONS.find((d) => d.id === dimensionId);
  if (!dimension) return false;
  return dimension.options.some((opt) => opt.id === optionId);
}

export function sanitizeAgreement(raw) {
  const initialValues = createInitialAgreement();
  if (!raw || typeof raw !== 'object') return initialValues;

  const clean = {
    nome: sanitizeText(raw.nome, MAX_TEXT_LENGTH),
    papel: sanitizeText(raw.papel, MAX_TEXT_LENGTH),
    notaExtra: sanitizeText(raw.notaExtra, MAX_NOTE_LENGTH)
  };

  for (const dimension of AGREEMENT_DIMENSIONS) {
    const candidate = raw[dimension.id];
    clean[dimension.id] = isValidOption(dimension.id, candidate)
      ? candidate
      : initialValues[dimension.id];
  }

  return clean;
}

function utf8ToBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  const base64 = typeof btoa === 'function'
    ? btoa(binary)
    : Buffer.from(bytes).toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(encoded) {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/')
    + '='.repeat((4 - (encoded.length % 4)) % 4);
  if (typeof atob === 'function') {
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function encodeAgreement(agreement) {
  const clean = sanitizeAgreement(agreement);
  return utf8ToBase64Url(JSON.stringify(clean));
}

export function decodeAgreement(token) {
  if (typeof token !== 'string' || !token.trim()) {
    return { ok: false, error: 'Nenhum código de acordo informado.' };
  }
  try {
    const jsonText = base64UrlToUtf8(token.trim());
    const parsed = JSON.parse(jsonText);
    return { ok: true, data: sanitizeAgreement(parsed) };
  } catch {
    return { ok: false, error: 'O link do acordo está incompleto ou inválido.' };
  }
}
