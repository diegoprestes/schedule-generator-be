# Schedule Generator — Backend

API REST para geração e persistência de escalas de funcionários em ambiente hospitalar. O backend recebe os dados de configuração (data de início, participantes, dias de folga), calcula a escala e armazena o resultado em PostgreSQL para consulta posterior.

Atualmente os módulos de **Ordem**, **Rotinas** e **Banho** estão implementados.

## Tecnologias

- Node.js + TypeScript
- Fastify
- PostgreSQL com Drizzle ORM (`postgres` driver)
- Zod (validação)
- Vitest, ESLint e Prettier

## Pré-requisitos

- [Node.js](https://nodejs.org/) >= 24
- [Docker](https://www.docker.com/) (Postgres local para desenvolvimento e testes)

## Como rodar

### 1. Postgres local (Docker)

```bash
docker compose up -d
```

Isso inicia Postgres 16 na porta `5432` com dois bancos: `schedule_dev` (desenvolvimento) e `schedule_test` (testes).

### 2. Backend

```bash
# Instalar dependências
npm install

# Ambiente local (Postgres Docker)
cp .env.example .env

# Aplicar migrations no banco local
npm run db:migrate

# Ambiente de desenvolvimento (http://localhost:3000)
npm run dev

# Build e execução em produção
npm run build
npm start
```

Na primeira execução com `npm run dev`, as migrations também são aplicadas automaticamente no startup (contra o banco definido em `.env`).

### Arquivos de ambiente

O projeto usa **dois arquivos `.env` separados** para não misturar banco local com Supabase:

| Arquivo         | Uso                               | Commitar? |
| --------------- | --------------------------------- | --------- |
| `.env`          | Desenvolvimento e testes locais   | Não       |
| `.env.supabase` | Migrations no Supabase (produção) | Não       |

**`.env`** (copie de `.env.example`) — aponta para o Postgres Docker:

```env
PORT=3000
CORS_ORIGIN=http://localhost:5173
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/schedule_dev
TEST_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/schedule_test
```

**`.env.supabase`** (copie de `.env.supabase.example`) — contém **apenas** a connection string do Supabase:

```env
DATABASE_URL=postgresql://postgres.[ref]:[password]@....pooler.supabase.com:6543/postgres?sslmode=require
```

Os scripts carregam o arquivo correto via `node --env-file` (Node >= 24):

- `npm run dev` / `npm run db:migrate` → leem `.env` (local)
- `npm run db:migrate:supabase` → lê `.env.supabase` (Supabase)

Assim você pode rodar o backend localmente sem acessar o Supabase, e aplicar migrations em produção sem alterar o `.env` local.

### Variáveis de ambiente

| Variável            | Arquivo         | Padrão (local)                                                | Descrição                                   |
| ------------------- | --------------- | ------------------------------------------------------------- | ------------------------------------------- |
| `PORT`              | `.env`          | `3000`                                                        | Porta do servidor HTTP                      |
| `CORS_ORIGIN`       | `.env`          | `http://localhost:5173`                                       | Origin(s) permitida(s) para o frontend      |
| `DATABASE_URL`      | `.env`          | `postgresql://postgres:postgres@localhost:5432/schedule_dev`  | URL de conexão PostgreSQL (dev)             |
| `TEST_DATABASE_URL` | `.env`          | `postgresql://postgres:postgres@localhost:5432/schedule_test` | URL do banco usado nos testes de integração |
| `DATABASE_URL`      | `.env.supabase` | —                                                             | Connection string Supabase (migrations)     |

`CORS_ORIGIN` aceita múltiplas origins separadas por vírgula (ex.: `http://localhost:5173,http://127.0.0.1:5173`).

## API

### Escala de Ordem

| Método   | Rota                   | Descrição                       |
| -------- | ---------------------- | ------------------------------- |
| `GET`    | `/schedule/orders`     | Lista todas as escalas de ordem |
| `GET`    | `/schedule/orders/:id` | Retorna uma escala específica   |
| `POST`   | `/schedule/orders`     | Cria uma nova escala de ordem   |
| `DELETE` | `/schedule/orders/:id` | Remove uma escala               |

Uma escala de ordem tem 20 dias a partir da data de início. A cada dia, a ordem dos participantes é rotacionada. Dias marcados como folga (`daysOff`) retornam a lista de participantes vazia.

### Escala de Banho

| Método   | Rota                  | Descrição                       |
| -------- | --------------------- | ------------------------------- |
| `GET`    | `/schedule/baths`     | Lista todas as escalas de banho |
| `GET`    | `/schedule/baths/:id` | Retorna uma escala específica   |
| `POST`   | `/schedule/baths`     | Cria uma nova escala de banho   |
| `DELETE` | `/schedule/baths/:id` | Remove uma escala               |

Uma escala de banho tem 12 dias ativos a partir da data de início, com exatamente 4 participantes divididos em duas duplas. Dias em `daysOff` são ignorados (não entram nos 12 dias). As duplas rotacionam progressivamente trocando um membro por dia ativo.

## Scripts úteis

| Comando                       | Descrição                                           |
| ----------------------------- | --------------------------------------------------- |
| `npm run dev`                 | Inicia o servidor com hot reload (usa `.env`)       |
| `npm run build`               | Compila o TypeScript para `dist/`                   |
| `npm start`                   | Executa o build compilado                           |
| `npm run test`                | Executa os testes (requer Docker, usa `.env`)       |
| `npm run lint`                | Verifica o código com ESLint                        |
| `npm run format`              | Verifica a formatação com Prettier                  |
| `npm run db:generate`         | Gera migrations a partir do schema (usa `.env`)     |
| `npm run db:migrate`          | Aplica migrations no Postgres **local**             |
| `npm run db:migrate:supabase` | Aplica migrations no **Supabase** (`.env.supabase`) |

## Supabase (produção)

1. Crie um projeto no [Supabase Dashboard](https://supabase.com/dashboard)
2. Copie a **Connection string** (Session pooler, porta 6543, recomendado para Node long-running)
3. Adicione `?sslmode=require` na URL se não estiver presente
4. Crie o arquivo de migrations:

   ```bash
   cp .env.supabase.example .env.supabase
   # Edite .env.supabase e cole a DATABASE_URL do Supabase
   ```

5. Rode migrations contra Supabase **uma vez**:

   ```bash
   npm run db:migrate:supabase
   ```

6. Valide as tabelas no Table Editor do Supabase (`order_schedules`, `order_schedule_days`)

Não exponha `DATABASE_URL` no frontend; use apenas no backend. Mantenha `.env.supabase` fora do Git.

## Deploy na Hostinger

### Configuração da app Node.js

| Campo                | Valor                                                     |
| -------------------- | --------------------------------------------------------- |
| **Build command**    | `npm run build`                                           |
| **Start command**    | `npm start`                                               |
| **Output directory** | `dist`                                                    |
| **Entry file**       | `server.js` (na raiz do projeto, **não** `dist/index.js`) |
| **Node.js**          | 24.x                                                      |

O `server.js` na raiz importa `dist/index.js` e inicia o servidor — padrão compatível com a Hostinger.

### Variáveis de ambiente (painel)

| Variável       | Valor                                                               |
| -------------- | ------------------------------------------------------------------- |
| `DATABASE_URL` | Session pooler Supabase (`?sslmode=require`) — **obrigatório**      |
| `CORS_ORIGIN`  | URL do frontend (ex.: `https://flashprestes.net`)                   |
| `PORT`         | Deixe a Hostinger definir (não force `3000` se o painel usar outra) |

### Logs de runtime (não confundir com build)

- **Logs de execução** no painel Node.js (filtro por severity)
- Ou **Gerenciador de arquivos** → pasta `nodejs` do site → `stderr.log`

Após o deploy, você deve ver linhas como:

```text
[schedule-generator-be] Starting...
[schedule-generator-be] Listening on 0.0.0.0:...
```

Se aparecer `DATABASE_URL is not set`, configure a variável no painel e reinicie.

### Testar em produção

```bash
curl https://api.flashprestes.net/health
curl https://api.flashprestes.net/schedule/orders
```

### Checklist

- Migrations já aplicadas no Supabase (`npm run db:migrate:supabase` local)
- `DATABASE_URL` no painel (pooler IPv4, não `db.*.supabase.co`)
- Entry file = `server.js`, start = `npm start`
- Conexões de saída permitidas para o host do Supabase

## Backups

- Local: `pg_dump` contra o Postgres Docker
- Supabase: `supabase db dump` ou backups automáticos do dashboard

## Frontend

Este backend é consumido pelo projeto [schedule-generator-fe](../schedule-generator-fe).
