# Testes da licença (C5)

Testam `app/licenca.js` com respostas de licença **simuladas**: nenhuma chamada real à Araújo Tech.
Rodam em celular iPhone (motor WebKit, do Safari) e Android (motor Chromium).

```bash
npm i -D @playwright/test && npx playwright install webkit chromium
npx playwright test -c tests/licenca/playwright.config.js
```

Cobrem: sem licença (404), ativo, suspenso (PT e ES com "usted"), liberação, plano Igrejas,
erro de rede / erro 500 / resposta inválida (nunca bloqueia por erro e mantém o último estado),
abertura sem internet, estado antigo `atlic_`, consulta só de 1 documento com 3 campos (sem listar,
sem script externo), sair da conta, troca de conta e nome com HTML (escapado).
