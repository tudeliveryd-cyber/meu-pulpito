#!/usr/bin/env bash
# Monta a pasta _previa/ a partir do site, trocando a configuração de
# PRODUÇÃO pela do projeto de TESTES e injetando a guarda ambiente.js.
# Falha (e nada é publicado) se sobrar qualquer sinal do projeto de produção.
set -euo pipefail
cd "$(dirname "$0")/../.."
source tools/ambiente/config-dev.env
OUT=_previa
rm -rf "$OUT"; mkdir -p "$OUT"
# Copia o site (sem ferramentas, testes, git, CI)
tar --exclude=./.git --exclude=./.github --exclude=./tools --exclude=./tests \
    --exclude=./_previa --exclude=./node_modules --exclude=./firebase.json \
    --exclude=./.firebaserc --exclude=./CNAME --exclude='*.py' -cf - . | tar -xf - -C "$OUT"
# Troca de configuração em todos os arquivos de texto
find "$OUT" -type f \( -name '*.html' -o -name '*.js' -o -name '*.json' -o -name '*.webmanifest' \) -print0 |
  xargs -0 sed -i \
    -e "s#${PROD_APIKEY}#${DEV_APIKEY}#g" \
    -e "s#${PROD_APPID}#${DEV_APPID}#g" \
    -e "s#${PROD_PROJECT}#${DEV_PROJECT}#g" \
    -e "s#${PROD_NUMBER}#${DEV_NUMBER}#g"
# A guarda entra DEPOIS da troca (ela precisa da lista de valores de produção)
cp tools/ambiente/ambiente.js "$OUT/ambiente.js"
grep -q "$PROD_PROJECT" "$OUT/ambiente.js" || { echo "ERRO: ambiente.js sem a lista de bloqueio"; exit 1; }
# Injeta a guarda como primeiro script de cada página
find "$OUT" -type f -name '*.html' -print0 |
  xargs -0 perl -0pi -e 's#(<head[^>]*>)#$1<script src="/ambiente.js"></script>#i unless /src="\/ambiente\.js"/'
# Não indexar a prévia
printf 'User-agent: *\nDisallow: /\n' > "$OUT/robots.txt"
rm -f "$OUT/sitemap.xml"
# VARREDURA: nenhum vestígio de produção pode sobrar (exceto a lista da própria guarda)
if grep -rIl -e "$PROD_PROJECT" -e "$PROD_NUMBER" -e "$PROD_APIKEY" "$OUT" | grep -v "^$OUT/ambiente.js$"; then
  echo "ERRO: a prévia ainda contém valores de PRODUÇÃO nos arquivos acima. Nada será publicado."; exit 1
fi
# Toda página precisa ter a guarda
FALTA=$(grep -rIL 'src="/ambiente.js"' --include='*.html' "$OUT" || true)
if [ -n "$FALTA" ]; then echo "ERRO: páginas sem ambiente.js:"; echo "$FALTA"; exit 1; fi
grep -q "projectId: \"$DEV_PROJECT\"" "$OUT/app/firebase-config.js" || { echo "ERRO: firebase-config.js não aponta para $DEV_PROJECT"; exit 1; }
echo "OK: prévia montada em $OUT/ apontando só para $DEV_PROJECT ($(find "$OUT" -name '*.html' | wc -l) páginas com a guarda)"
