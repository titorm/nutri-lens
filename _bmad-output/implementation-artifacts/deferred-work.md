# Deferred Work

## Deferred from: code review of 1-1-monorepo-initialization (2026-05-05)

- `assets/icon.png` e diretório `assets/` inexistentes em `apps/mobile/app.json` — esperado em scaffold placeholder, resolver antes do primeiro build EAS.
- `android.adaptiveIcon.foregroundImage` ausente — necessário para EAS build Android, resolver antes de build de produção.
- `console.log` em `apps/api/src/main.ts` em vez de NestJS Logger — será substituído em Epic 6 (Sentry + structured logging).
- Race condition em `turbo dev` — shared pode não ter emitido dist antes da API iniciar na primeira inicialização fria. Mitigado pelo watch mode em uso normal.
- `NUTRI_LENS_VERSION` em `packages/shared/src/index.ts` duplica a versão do package.json — pode divergir silenciosamente em bumps de versão.
- `packages/shared` sem script `lint` — Turbo silenciosamente pula. Adicionar ao configurar tooling de linting.

## Deferred from: code review of 1-3-nestjs-api-scaffold.md (2026-05-06)
- Interceptor de Logging [apps/api/src/common/interceptors/logging.interceptor.ts]: O interceptor atual é apenas um passthrough. A implementação completa do logging estruturado está planejada para a Story 6.1.
