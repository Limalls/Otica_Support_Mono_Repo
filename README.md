# Ótica Support

Site de uma ótica: **vende óculos de sol** e **agenda consultas de vista**. Projeto do IFRN, com três aplicações no mesmo repositório.

| Pasta | O que é | Tecnologias | Porta |
|---|---|---|---|
| `backend/` | API | FastAPI, SQLAlchemy 2, Alembic, PostgreSQL, JWT | 8000 |
| `frontend/` | Loja para o cliente (catálogo, carrinho, checkout, agendamento) | React 19, Vite, Tailwind v4, React Query | 5173 |
| `painel/` | Painel do dono (pedidos, consultas, produtos) | React 19, Vite, Tailwind v4, React Query | 5174 |

## Como rodar (com Docker)

Você precisa do [Docker Desktop](https://www.docker.com/products/docker-desktop/) e do Node 20+.

```bash
# 1. Banco + API (na raiz do projeto). Demora alguns minutos na primeira vez.
docker compose up -d --build

# 2. Loja (outro terminal)
cd frontend && npm install && cp .env.example .env && npm run dev

# 3. Painel (outro terminal)
cd painel && npm install && cp .env.example .env && npm run dev
```

O passo 1 já cria as tabelas, cadastra 8 óculos de exemplo e cria o usuário do dono:

- Loja: http://localhost:5173
- Painel: http://localhost:5174, com o e-mail `dono@otica.com` e a senha `otica12345`
- API e documentação: http://localhost:8000/docs

Para trocar a senha, a chave secreta ou desligar os óculos de exemplo, copie o `.env.example` da raiz para `.env`, edite e rode `docker compose up -d --build` de novo. A senha padrão serve só para desenvolvimento.

Comandos úteis: `docker compose logs -f api` (ver mensagens da API), `docker compose down` (desligar, mantendo os dados) e `docker compose down -v` (desligar e **apagar** o banco).

### Sem Docker

Precisa de Python 3.11+ e de um PostgreSQL (instalado, ou um grátis em [neon.tech](https://neon.tech)).

```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # coloque seu DATABASE_URL e troque o SECRET_KEY
alembic upgrade head
python -m scripts.popular          # (opcional) óculos de exemplo
python -m scripts.criar_dono --email dono@otica.com
uvicorn app.main:app --reload
```

Depois siga os passos 2 e 3 acima.

## Testes e verificação

```bash
cd backend && pytest          # 199 testes (SQLite em memória; com TEST_DATABASE_URL, no PostgreSQL)
cd frontend && npm run lint && npm run build
cd painel   && npm run lint && npm run build
```

## O que cada parte faz

**Loja:** catálogo com busca e filtro, página do produto com ficha técnica, carrinho (guardado no navegador), checkout com Pix ou cartão e agendamento de exame com calendário e horários livres.

**Painel:** resumo do dia (pedidos, consultas, faturamento), lista de pedidos com filtros e mudança de situação, lista de consultas com confirmação/conclusão/cancelamento e cadastro, edição e ocultação de produtos.

**API:** regras de negócio. O preço e o total dos pedidos são sempre calculados no servidor; o estoque é baixado ao criar o pedido e devolvido se ele for cancelado; um mesmo horário não pode ser marcado duas vezes (garantido por índice único no banco).

## Variáveis de ambiente

Cada pasta tem um `.env.example` comentado. As principais:

- `backend/.env` (só sem Docker): `DATABASE_URL`, `SECRET_KEY`, `CORS_ORIGINS` (endereços da loja e do painel), horário de funcionamento (`HORARIO_ABERTURA`, `HORARIO_FECHAMENTO`, `DURACAO_CONSULTA_MIN`, `DIAS_FUNCIONAMENTO`), `TIMEZONE`.
- `frontend/.env` e `painel/.env`: `VITE_API_URL` (endereço da API). Na loja, `VITE_USE_MOCKS=true` usa dados de exemplo sem a API.

## Limites conhecidos

- **Pagamentos são simulados.** Não há gateway real: o Pix gera um código de exemplo e o cartão é aprovado, a menos que seja o cartão de teste `4000 0000 0000 0002`, que é recusado. O número do cartão nunca é enviado à API. Para vender de verdade, é preciso implementar um provedor real (há uma interface em `backend/app/services`) e confirmar o Pix por webhook; hoje o dono marca o pedido como pago no painel.
- Não há envio de e-mail de confirmação.
- Imagens dos produtos são desenhadas em SVG a partir da forma e das cores; o campo `imagem_url` existe na API, mas ainda não é usado pelas telas.
- A logo da ótica ainda não foi adicionada.
- As migrations e os testes foram verificados num PostgreSQL 16 real. O `Dockerfile` e o `docker-compose.yml` foram escritos e a rotina de inicialização testada fora do Docker, mas **o build da imagem não pôde ser executado** no ambiente onde o projeto foi feito: se der erro no `docker compose up`, avise.

## Contribuindo

Veja `CONTRIBUTING.md`. Licença em `LICENSE`.
# Otica_Support_Mono_Repo
# Otica_Support_Mono_Repo
