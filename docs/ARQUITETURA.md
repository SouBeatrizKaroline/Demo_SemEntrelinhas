# Arquitetura de Software do SemEntrelinhas

Este documento registra as decisões arquiteturais, os princípios de código limpo, a estratégia de privacidade (LGPD) e o caminho de escalabilidade do **SemEntrelinhas** (MVP da Equipe Infinito no Autismo Tech 2026).

## 1. Princípios Arquiteturais

1. **Separação de responsabilidades (Clean Architecture enxuta):**
   - `src/js/domain/`: regras puras de negócio (esquema do acordo, codificação segura, tradução para gestor com marcos de 30/60/90 dias e motor linguístico de demandas). Não depende de `window`, `document` ou APIs externas, o que permite testes unitários determinísticos em Node.js.
   - `src/js/state/`: gerenciamento centralizado de estado (`store.js`) com fluxo previsível (pub/sub) e persistência local tolerante a falhas.
   - `src/js/ui/`: renderização acessível e modular, isolando toda manipulação de DOM no utilitário seguro `dom.js`.
2. **Privacidade desde o início (Privacy by Design / LGPD):**
   - Nenhum dado clínico, diagnóstico médico ou laudo é coletado.
   - Não há banco de dados remoto, cookies de rastreamento ou autenticação no MVP.
   - O link compartilhável (`#gestor?a=<payload>`) codifica apenas preferências operacionais em Base64URL no fragmento de hash da URL, que por especificação HTTP não é enviado em requisições de servidor.
3. **Segurança e prevenção de XSS:**
   - Toda renderização de texto fornecido pelo usuário utiliza `textContent` / `createTextNode` via `dom.js` (nunca `innerHTML` com dados dinâmicos).
   - O módulo `agreementCodec.js` aplica validação por lista fechada (allowlist) em todas as dimensões e limita o tamanho dos campos de texto livre.
4. **Acessibilidade neurodivergente (UX/UI):**
   - Design tokens semânticos em `tokens.css` para **Modo Calmo** (inicial), **Alto Contraste (WCAG AAA)** e **Modo Noturno**.
   - Animações e transições desativadas desde o início (`data-motion="reduced"`), foco visível consistente (`:focus-visible`), `skip-link`, papéis ARIA de abas (`tablist`/`tab`/`tabpanel`) e anúncios via `aria-live="polite"`.
   - Zero dependências externas (sem CDN, sem build obrigatório), garantindo abertura instantânea e estabilidade em qualquer navegador.

## 2. Fluxo de Dados do MVP

```text
[Usuário] -> (Views em src/js/ui)
                |
                v
         [Store pub/sub] <---> [localStorage opcional]
                |
                v
      [Domínio puro em src/js/domain]
        |- agreementSchema.js   (catálogo imutável)
        |- agreementCodec.js    (Base64URL + validação)
        |- managerTranslator.js (3 microações + roteiro 1:1 + 30/60/90 dias)
        |- demandTranslator.js  (regras de ambiguidade + resposta literal)
```

## 3. Decisões Arquiteturais (ADRs)

- **ADR-01: Aplicação estática com ES Modules nativos (sem bundler no MVP).**
  - *Motivo:* entrega funcional em prazo curto de hackathon, deploy imediato no GitHub Pages (HTTPS sem login), manutenção simples pelos 5 integrantes da equipe e custo zero de hospedagem.
- **ADR-02: Compartilhamento via hash Base64URL em vez de banco de dados no MVP.**
  - *Motivo:* elimina risco de vazamento de dados pessoais, dispensa cadastro/login (reduzindo atrito de adoção) e permite uso imediato durante o próprio hackathon.
- **ADR-03: Motor determinístico local no Tradutor de Demandas.**
  - *Motivo:* funciona offline, tem latência zero, custo zero por requisição e comportamento previsível sem depender de chaves de API no front-end.

## 4. Caminho de Escalabilidade (Pós-Hackathon / B2B SaaS)

A camada de domínio pura (`src/js/domain/`) foi desenhada para ser reaproveitada sem reescrita nas próximas fases:
- **Fase 2 (Integrações B2B):** encapsular `demandTranslator.js` e `managerTranslator.js` em extensões para Microsoft Teams, Slack e Jira, mantendo o processamento local ou via backend corporativo com SSO.
- **Fase 3 (Painel de RH e Retenção):** adicionar métricas agregadas e anônimas (nunca individuais) de aderência de combinados nos primeiros 90 dias, integrável a parceiros de empregabilidade como aTip e Mindversa.
- **Fase 4 (IA híbrida opcional):** combinar o motor determinístico (camada gratuita e rápida) com modelos de linguagem configurados por empresa (camada paga B2B) para reescrita contextual de documentos internos.
