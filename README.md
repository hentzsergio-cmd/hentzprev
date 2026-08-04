# HentzPrev — Sistema de Auditoria Previdenciária

Plataforma web para **auditar dados previdenciários** (CNIS, CTPS, extratos) e
**simular a aposentadoria** no RGPS/INSS conforme a legislação em vigor
(**EC 103/2019** — Reforma da Previdência).

O usuário importa os PDFs, o app extrai os salários de contribuição e vínculos e
calcula automaticamente todos os parâmetros do pedido de aposentadoria.

## Recursos

- **Importação de PDF** (CNIS, tabela de remuneração mês a mês, CTPS) via `pdf.js`,
  100% no navegador — nenhum documento é enviado a servidor.
- **Auditoria**: detecção de lacunas de remuneração, indicadores de pendência do
  CNIS e vínculos concomitantes.
- **Simulação de aposentadoria** conforme EC 103/2019:
  - Tempo de contribuição (com eliminação de períodos concomitantes)
  - Carência
  - Salário-de-benefício (média de 100% dos salários desde 07/1994, corrigidos)
  - Regras avaliadas: **idade (permanente)**, **transição por pontos**,
    **idade mínima progressiva**, **pedágio 50%** e **pedágio 100%**
  - Coeficiente (60% + 2% por ano excedente) e **RMI** estimada por regra
  - Indica o **melhor enquadramento** elegível

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · pdf.js · lucide-react

## Requisitos

Node.js **>= 22.12** (veja `.nvmrc`). Se usar nvm: `nvm use`.

## Rodar

```bash
npm install
npm run dev      # http://localhost:5173
```

No Windows, você também pode dar duplo clique em **`Iniciar-HentzPrev.bat`**, que instala as
dependências (se necessário) e abre o navegador automaticamente.

## Build e lint

```bash
npm run build
npm run lint
```

## Arquitetura

```
src/
  domain/        # motor de cálculo previdenciário (puro, sem UI)
    types.ts       tipos do domínio
    tempo.ts       tempo de contribuição, idade, concomitância
    salario.ts     carência e salário-de-benefício
    regras.ts      regras EC 103/2019 (pontos, idade, pedágios) + coeficiente/fator
    auditoria.ts   detecção de inconsistências (lacunas, indicadores…)
    simulacao.ts   orquestrador da simulação
  parsing/       # extração de PDF → dados do domínio
    pdf.ts         extração de texto (pdf.js)
    cnis.ts        parser de salários de contribuição do CNIS
  ui/            # componentes React
  data/          # caso de exemplo (substituído pela importação)
```

## Precisão e limitações

- A **correção monetária** dos salários usa uma tabela de índices oficiais que deve
  ser carregada (`TabelaCorrecao`). Sem ela, os valores são nominais — o
  salário-de-benefício exibido é aproximado até os índices serem fornecidos.
- O **fator previdenciário** (pedágio 50%) depende da expectativa de sobrevida
  (IBGE) na DER.
- O parser de CNIS é heurístico; confira os dados importados na aba **Documentos**.
- **As estimativas não substituem análise jurídica/pericial oficial.**
