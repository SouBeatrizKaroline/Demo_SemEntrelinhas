# SemEntrelinhas

**Onboarding e comunicação literal no trabalho para pessoas neurodivergentes e seus gestores, sem exposição de diagnóstico médico.**

Projeto desenvolvido pela **Equipe Infinito** na **8ª Edição do Autismo Tech 2026 (AT-Q4-2026)**.

## Por que o SemEntrelinhas existe?

Na pesquisa de campo conduzida pela Equipe Infinito (`n = 29` respondentes, sendo 62,1% pessoas neurodivergentes e 24,1% rede de apoio):
- **77,8%** das pessoas neurodivergentes apontaram **Comunicação e Convivência** como barreira recorrente (e 62,1% na amostra geral).
- **88,9%** das pessoas neurodivergentes recorrem a **esforço extra com desgaste (masking)** para lidar com barreiras, enquanto apenas **27,8%** usam ferramentas ou apps hoje.
- **79,3%** da amostra está trabalhando atualmente, mas a sobrecarga média atinge **3,56/5,0** entre neurodivergentes.

O **SemEntrelinhas** ataca o atrito diário nos **primeiros 90 dias de trabalho (ou de um projeto em equipe)** em áreas técnicas, administrativas, financeiras e de atendimento, sem pedir laudo, sem exigir cadastro e sem expor dados sensíveis em servidores.

## O que o MVP entrega hoje (pronto para uso)

1. **Meu Acordo de Trabalho:** seleção rápida (1 minuto) de 5 combinados operacionais (canal de demandas, reuniões, foco, feedback e mudança de prioridade), gerando um **link privado compartilhável** que guarda os dados apenas na própria URL (hash Base64URL).
2. **Visão do Gestor e Equipe:** ao abrir o link, a liderança recebe **3 microações práticas semanais**, um **roteiro de 1:1 de 5 minutos** e um **checklist de retenção de 30, 60 e 90 dias**.
3. **Tradutor de Demandas:** motor linguístico 100% local com 4 exemplos reais (administrativo/financeiro, corporativo, tecnologia e atendimento/operações) que detecta expressões vagas ("pra ontem", "dá uma olhada", "toque a mais"), separa passos objetivos e gera uma resposta direta e educada pronta para copiar.
4. **Barra de Conforto Sensorial:** alternância imediata entre **Modo Calmo**, **Alto Contraste (WCAG AAA)**, **Modo Noturno** e **Fonte 120%**, com animações desativadas desde o início.

## Arquitetura e Código Limpo

O projeto segue separação estrita entre **domínio puro**, **estado previsível** e **interface acessível**, sem frameworks pesados nem dependências externas:

```text
HackathonAutismoTech2026_SemEntrelinhas/
├── index.html                  # Entrada semântica HTML5 + ARIA + skip-link
├── package.json                # Configuração ESM e script de testes nativo
├── README.md                   # Documentação principal
├── LICENSE                     # Licença MIT
├── docs/
│   └── ARQUITETURA.md          # Decisões arquiteturais (ADR), LGPD e roadmap
├── src/
│   ├── styles/
│   │   ├── tokens.css          # Design tokens (calmo, alto contraste, modo noturno)
│   │   ├── base.css            # Base acessível e redução de movimento
│   │   └── components.css      # Componentes responsivos
│   └── js/
│       ├── domain/             # Regras puras (zero dependência de DOM)
│       │   ├── agreementSchema.js
│       │   ├── agreementCodec.js
│       │   ├── managerTranslator.js
│       │   └── demandTranslator.js
│       ├── state/
│       │   └── store.js        # Estado previsível (pub/sub + localStorage opcional)
│       ├── ui/                 # Views modulares com proteção contra XSS (textContent)
│       │   ├── dom.js
│       │   ├── sensoryBar.js
│       │   ├── agreementView.js
│       │   ├── managerView.js
│       │   └── demandView.js
│       └── main.js             # Bootstrap e roteamento por hash
└── tests/
    └── domain.test.mjs         # Testes unitários nativos em Node.js
```

Detalhes técnicos completos em [`docs/ARQUITETURA.md`](./docs/ARQUITETURA.md).

## Como executar localmente

Qualquer servidor estático funciona (necessário apenas para carregar módulos ES6):

```bash
# Opção 1: Python 3
python3 -m http.server 8080

# Opção 2: Node.js
npx serve .
```

Acesse `http://localhost:8080` no navegador.

## Como rodar os testes unitários

Requer Node.js 18+:

```bash
npm test
```

## Como publicar no GitHub Pages (link aberto para jurados)

1. No repositório no GitHub, abra **Settings > Pages**.
2. Em **Build and deployment**, selecione **Deploy from a branch**.
3. Escolha a branch **`main`** e a pasta **`/ (root)`**, depois clique em **Save**.
4. Em cerca de 1 minuto, o link HTTPS público estará no ar, acessível sem login em qualquer navegador.

## Equipe Infinito (Autismo Tech 2026)

- Beatriz Karoline Cordeiro da Silva
- Jefferson Alves Correia Lima
- Guilherme Marques Antunes
- Antonio Marcos da Silva Dantas Carvalho
- Cristy Ellen Brito dos Santos

## Licença

Distribuído sob a licença MIT. Consulte [`LICENSE`](./LICENSE).
