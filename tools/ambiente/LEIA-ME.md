# Ambiente de testes (C1)

Produção continua igual: **GitHub Pages a partir da `main`**, Firebase `meu-pulpito-app`.
Nada aqui publica em produção.

## Como funciona
1. Todo PR para a `main` dispara `.github/workflows/previa.yml`.
2. `preparar-previa.sh` copia o site para `_previa/`, troca a configuração de
   produção pela do projeto **meu-pulpito-dev** e injeta `ambiente.js` em todas as páginas.
   Se sobrar qualquer valor de produção, ele falha e nada é publicado.
3. A Action entra no meu-pulpito-dev por **OIDC** (sem chave guardada),
   publica as regras do Firestore no projeto de testes e um canal de prévia
   (`pr-<número>`, expira em 7 dias).
4. `tests/isolamento` roda no iPhone (WebKit) e Android (Chromium) contra a prévia:
   - nenhum arquivo servido contém dados de produção;
   - nenhum pedido de rede vai para produção, e a faixa "AMBIENTE DE TESTES" aparece;
   - a guarda bloqueia pedidos para produção antes de saírem do aparelho;
   - o login de teste entra no meu-pulpito-dev (token com `aud = meu-pulpito-dev`).
5. A Action comenta o endereço da prévia no PR.

## Peças no Google Cloud (projeto meu-pulpito-dev, 646087584020)
Criadas uma vez por `oidc.sh` (pode rodar de novo sem estragar nada):
- conta de serviço `github-previa` (Hosting admin, Rules admin, Service Usage consumer, API Keys viewer) — só no dev;
- pool `github` + provedor `meu-pulpito`, que só aceita o repositório `tudeliveryd-cyber/meu-pulpito`.

## Segredos do GitHub
- `MP_DEV_SENHA_TESTE`: senha das contas `pastor.*@teste.meupulpito.com`.
- `MP_DEV_SENHA_ADMIN`: senha do administrador **de teste** (só no meu-pulpito-dev).

## Rodar o teste de isolamento localmente
```
bash tools/ambiente/preparar-previa.sh
(cd _previa && python3 -m http.server 4320) &
cd tests/isolamento && npm install && PREVIA_URL=http://localhost:4320 npx playwright test
```
