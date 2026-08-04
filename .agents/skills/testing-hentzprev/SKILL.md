---
name: Testing HentzPrev
description: How to run and E2E-test the HentzPrev previdenciário app (React + Vite + pdfjs), including a known PDF-import browser-compat gotcha.
---

# Testing HentzPrev

Frontend-only app (React 19 + Vite 8 + Tailwind v4 + pdfjs-dist). No backend.

## Run
- Requires **Node 22.12** (system Node 20.18 fails native optional bindings).
  `source "$HOME/.nvm/nvm.sh" && nvm use 22.12.0 && npm install && npm run dev` → http://localhost:5173
- `npm run lint` and `npm run build` should both pass on Node 22.12.

## Compute expected values (ground truth)
The calculation engine is pure TS under `src/domain/`. Run it directly with `npx tsx` to get
exact expected values (TC, idade, salário-de-benefício, per-rule eligibility) before asserting in the UI.
Import `casoExemplo` from `src/data/exemplo.ts`, then `simular()` / `auditar()`.

## Feature map
- Aba Documentos: editable segurado (nome, nascimento, Sexo select, DER date input). Editing DER or Sexo
  reactively recalculates Simulação. Vínculos(3) + Salários(385) tables.
- Aba Auditoria: sample case yields exactly 1 Crítico (lacuna in "Metalúrgica Exemplo Ltda"), counters 1/0/0.
- Aba Simulação: 4 stat cards + "Melhor enquadramento" + 5 EC 103/2019 rules (pedágio 100%/50%, pontos,
  idade progressiva, idade permanente). Male sample = 3 eligible; Female flips idade rules to eligible and
  pedágio 50% to not-eligible. DER=2019-11-13 makes all rules non-eligible.

## PDF import — browser compatibility (resolved)
`pdfjs-dist@5.6` worker used `Uint8Array.prototype.toHex()` / `fromBase64()` (Chrome 140+ only), so on
older Chrome the upload threw **`n.toHex is not a function`** and nothing imported. Fixed by pinning
`pdfjs-dist` to the **4.x** line (see `package.json`). If bumping pdfjs again, re-test PDF import on a
pre-140 Chrome before merging, or ship a `toHex`/`fromHex`/`fromBase64` worker polyfill.
- Synthetic CNIS PDF for testing the parser: regex expects lines `MM/AAAA valor` (pt-BR), e.g.
  `07/1990 1.234,56`. A hand-crafted minimal PDF with BT/Tj text lines is parseable by pdfjs.

## Devin Secrets Needed
None (fully local, no auth).
