# Schedule Generator — Backend

API REST para geração e persistência de escalas de funcionários em ambiente hospitalar. O backend recebe os dados de configuração (data de início, participantes, dias de folga), calcula a escala e armazena o resultado em banco SQLite para consulta posterior.

Atualmente o módulo de **Ordem** está implementado. Os módulos de **Rotinas** e **Banho** estão previstos para implementação futura.

## Tecnologias

- Node.js + TypeScript
- Fastify
- SQLite com Drizzle ORM
- Zod (validação)
- Vitest, ESLint e Prettier

## Pré-requisitos

- [Node.js](https://nodejs.org/) >= 24

## Como rodar

```bash
# Instalar dependências
npm install

# Ambiente de desenvolvimento (http://localhost:3000)
npm run dev

# Build e execução em produção
npm run build
npm start
```

Na primeira execução, o banco SQLite é criado automaticamente em `./data/schedule.db` e as migrations são aplicadas.

### Variáveis de ambiente

| Variável      | Padrão                  | Descrição                              |
| ------------- | ----------------------- | -------------------------------------- |
| `PORT`        | `3000`                  | Porta do servidor HTTP                 |
| `CORS_ORIGIN` | `http://localhost:5173` | Origin(s) permitida(s) para o frontend |

Copie `.env.example` para `.env` e ajuste conforme necessário. `CORS_ORIGIN` aceita múltiplas origins separadas por vírgula (ex.: `http://localhost:5173,http://127.0.0.1:5173`).

## API

### Escala de Ordem

| Método   | Rota                   | Descrição                       |
| -------- | ---------------------- | ------------------------------- |
| `GET`    | `/schedule/orders`     | Lista todas as escalas de ordem |
| `GET`    | `/schedule/orders/:id` | Retorna uma escala específica   |
| `POST`   | `/schedule/orders`     | Cria uma nova escala de ordem   |
| `DELETE` | `/schedule/orders/:id` | Remove uma escala               |

Uma escala de ordem tem 20 dias a partir da data de início. A cada dia, a ordem dos participantes é rotacionada. Dias marcados como folga (`daysOff`) retornam a lista de participantes vazia.

## Scripts úteis

| Comando               | Descrição                            |
| --------------------- | ------------------------------------ |
| `npm run dev`         | Inicia o servidor com hot reload     |
| `npm run build`       | Compila o TypeScript para `dist/`    |
| `npm start`           | Executa o build compilado            |
| `npm run test`        | Executa os testes unitários          |
| `npm run lint`        | Verifica o código com ESLint         |
| `npm run format`      | Verifica a formatação com Prettier   |
| `npm run db:generate` | Gera migrations a partir do schema   |
| `npm run db:migrate`  | Aplica migrations pendentes no banco |

## Frontend

Este backend é consumido pelo projeto [schedule-generator-fe](../schedule-generator-fe).
