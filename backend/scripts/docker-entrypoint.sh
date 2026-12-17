#!/bin/sh
# Roda toda vez que o container da API inicia: prepara o banco e sobe o servidor.
set -e

echo "==> Criando/atualizando as tabelas"
alembic upgrade head

if [ "${SEED_EXEMPLOS:-true}" = "true" ]; then
  echo "==> Cadastrando óculos de exemplo (só se o banco estiver vazio)"
  python -m scripts.popular
fi

if [ -n "${DONO_EMAIL:-}" ] && [ -n "${DONO_SENHA:-}" ]; then
  echo "==> Garantindo o usuário do dono (${DONO_EMAIL})"
  python -m scripts.criar_dono --email "$DONO_EMAIL" --redefinir-senha
fi

echo "==> Iniciando a API em http://localhost:8000"
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
