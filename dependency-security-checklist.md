# Dependency security checklist

Notas de manutenção para dependências com histórico de alertas de segurança no backend.

## Contexto

As vulnerabilidades abaixo foram corrigidas com upgrade de versões e um override de `esbuild`:

| Alerta              | Pacote afetado                                                    | Correção aplicada |
| ------------------- | ----------------------------------------------------------------- | ----------------- |
| CVE-2026-39356      | `drizzle-orm`                                                     | `>= 0.45.2`       |
| GHSA-gv7w-rqvm-qjhr | `esbuild` (via `drizzle-kit`, `vitest` → `vite`)                  | `>= 0.28.1`       |
| GHSA-67mh-4wv8-2f99 | `esbuild@0.18.x` (via `@esbuild-kit/core-utils` em `drizzle-kit`) | `>= 0.28.1`       |

O `drizzle-kit` estável ainda declara `@esbuild-kit/esm-loader` (deprecated) e `esbuild: ^0.25.x`, que não sobe para `0.28` pelo caret em versão `0.x`. Por isso existe `overrides.esbuild` em `package.json` até o upstream publicar fix nativo ([issue #5481](https://github.com/drizzle-team/drizzle-orm/issues/5481), [PR #5689](https://github.com/drizzle-team/drizzle-orm/pull/5689)).

**CVE-2026-39356** afeta `sql.identifier()`, `.as()` e aliases dinâmicos com input não confiável. O backend usa schema estático e operadores seguros (`eq`, `desc`, template `sql`); mesmo assim o upgrade é obrigatório para fechar o alerta.

## Versões mínimas

- `drizzle-orm` — `>= 0.45.2`
- `drizzle-kit` — alinhado à mesma linha minor do ORM (ex.: `^0.31.10` com ORM `0.45.x`)
- `esbuild` (todas as instâncias na árvore) — `>= 0.28.1`

## Verificação periódica

```bash
cd schedule-generator-be

# Versões resolvidas (nenhuma instância abaixo dos mínimos)
npm ls drizzle-orm esbuild

# Relatório de auditoria
npm audit

# Quality gate completo
docker compose up -d
npm run lint && npm run format && npm test
```

Critérios de aceite:

- `npm ls esbuild` — nenhuma instância abaixo de `0.28.1`
- `npm ls drizzle-orm` — `0.45.2` ou superior
- Lint, Prettier e testes passando

Após upgrade de dependências, preferir reinstalação limpa para scanners lerem binários corretos:

```bash
rm -rf node_modules && npm install
```

## Quando reavaliar o override de esbuild

Remover ou simplificar `overrides.esbuild` quando:

- `drizzle-kit` stable deixar de depender de `@esbuild-kit/*` e declarar `esbuild >= 0.28`
- `npm ls esbuild` mostrar apenas versões seguras **sem** override

Acompanhar [drizzle-orm#5481](https://github.com/drizzle-team/drizzle-orm/issues/5481) e [PR #5689](https://github.com/drizzle-team/drizzle-orm/pull/5689).

## Checklist pós-upgrade Drizzle

1. `npm run db:generate` — se schema em `src/db/schema/` mudou
2. `npm run db:migrate` — aplicar migrations no banco local
3. `npm run lint && npm run format && npm test` — quality gate
4. Smoke test manual da API (`npm run dev`) se houver mudança de comportamento
