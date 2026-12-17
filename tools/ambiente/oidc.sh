#!/usr/bin/env bash
# C1 - Liga o GitHub Actions ao projeto de TESTES meu-pulpito-dev via OIDC
# (Workload Identity Federation), sem chave JSON.
# Seguro: confere o numero do projeto e para se nao for o de testes.
# Nunca toca no projeto de producao meu-pulpito-app.
set -euo pipefail
P=meu-pulpito-dev
NUM=646087584020
REPO=tudeliveryd-cyber/meu-pulpito
SA=github-previa@$P.iam.gserviceaccount.com

N=$(gcloud projects describe "$P" --format='value(projectNumber)')
if [ "$N" != "$NUM" ]; then echo "PROJETO ERRADO ($N) - NADA FOI FEITO"; exit 1; fi
echo "Projeto conferido: $P ($N)"
gcloud config set project "$P" >/dev/null

gcloud services enable iamcredentials.googleapis.com sts.googleapis.com \
  firebasehosting.googleapis.com firebaserules.googleapis.com --project="$P"
echo "ok servicos"

if ! gcloud iam service-accounts describe "$SA" --project="$P" >/dev/null 2>&1; then
  gcloud iam service-accounts create github-previa \
    --display-name="GitHub previas (somente dev)" --project="$P"
fi
echo "ok conta de servico $SA"

for R in roles/firebasehosting.admin roles/firebaserules.admin \
         roles/serviceusage.serviceUsageConsumer roles/serviceusage.apiKeysViewer; do
  gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:$SA" \
    --role="$R" --condition=None --quiet >/dev/null
  echo "ok $R"
done

if ! gcloud iam workload-identity-pools describe github --location=global --project="$P" >/dev/null 2>&1; then
  gcloud iam workload-identity-pools create github --location=global \
    --display-name="GitHub" --project="$P"
fi
echo "ok pool github"

if ! gcloud iam workload-identity-pools providers describe meu-pulpito --location=global \
     --workload-identity-pool=github --project="$P" >/dev/null 2>&1; then
  gcloud iam workload-identity-pools providers create-oidc meu-pulpito \
    --location=global --workload-identity-pool=github --display-name="meu-pulpito" \
    --issuer-uri="https://token.actions.githubusercontent.com" \
    --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.ref=assertion.ref" \
    --attribute-condition="assertion.repository=='$REPO'" --project="$P"
fi
echo "ok provedor OIDC (so aceita $REPO)"

gcloud iam service-accounts add-iam-policy-binding "$SA" \
  --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$NUM/locations/global/workloadIdentityPools/github/attribute.repository/$REPO" \
  --project="$P" >/dev/null
echo "ok ligacao GitHub -> $SA"
echo "PRONTO"
