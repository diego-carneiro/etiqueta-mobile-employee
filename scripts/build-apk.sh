#!/usr/bin/env bash
# Gera o build no EAS a partir da branch api-test (versão que consome a API):
# APK interno (preview, API de homologação) ou .aab das lojas (production,
# API de produção).
#
# O EAS empacota o que está na pasta (a branch em que você está), não uma
# branch escolhida no servidor. Este script garante que:
#   1. você está na branch api-test;
#   2. não há alterações sem commit (o eas.json também exige: requireCommit);
#   3. a branch local está igual à origin/api-test, se ela existir.
#
# Uso: npm run build:apk            (perfil preview, APK interno)
#      npm run build:aab            (perfil production, .aab do Google Play)
set -euo pipefail

BRANCH="api-test"
PROFILE="${1:-preview}"
case "$PROFILE" in
  preview|production) ;;
  *) echo "Uso: npm run build:apk [-- preview|production]"; exit 1 ;;
esac

cd "$(git rev-parse --show-toplevel)"

current="$(git rev-parse --abbrev-ref HEAD)"
if [[ "$current" != "$BRANCH" ]]; then
  echo "✖ Você está na branch '$current'. O APK com API sai da '$BRANCH':"
  echo "    git checkout $BRANCH"
  exit 1
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "✖ Há alterações sem commit. Faça o commit (ou stash) antes do build:"
  git status --short
  exit 1
fi

if git ls-remote --exit-code --heads origin "$BRANCH" >/dev/null 2>&1; then
  git fetch --quiet origin "$BRANCH"
  if [[ "$(git rev-parse HEAD)" != "$(git rev-parse "origin/$BRANCH")" ]]; then
    echo "⚠ A '$BRANCH' local difere da origin/$BRANCH (push ou pull pendente)."
    echo "  Seguindo com o commit local $(git rev-parse --short HEAD)."
  fi
fi

if grep -rq "src/mock" app src 2>/dev/null; then
  echo "✖ Código do modo mock encontrado; esta branch deve consumir só a API."
  exit 1
fi

echo "✔ Branch $BRANCH @ $(git rev-parse --short HEAD) — perfil '$PROFILE'"
exec npx eas build --platform android --profile "$PROFILE"
