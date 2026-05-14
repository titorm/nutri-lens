# Deferred Work

## Deferred from: code review of 1-10-dashboard-goals-display Round 3 (2026-05-14)

- **R3-F3**: Merge com `DEFAULT_MACRO_VISIBILITY` em vez de estado atual do DB em `updateProfile` — partial update `{ calories: false }` resulta em defaults para campos omitidos em vez de preservar valores existentes no DB. Semântica intencional v1 (simplifica o fluxo de settings). Corrigir em Epic 3 se clientes mobile evoluírem para partial updates granulares.
- **R3-F4**: `UserProfile.macroVisibility` opcional no tipo compartilhado mas `getProfile` sempre retorna o campo — tension entre resilience de API evolution e precisão de tipo. Documentar intenção ou tornar required quando migration for aplicada em todos os ambientes.

## Deferred from: code review of 1-10-dashboard-goals-display Round 2 (2026-05-14)

- **R2-F4**: `DEFAULT_MACRO_VISIBILITY` duplicado em 3 arquivos (`users.service.ts`, `macro-display.tsx`, `index.tsx`) — risco de inconsistência se defaults mudarem. Refactor: exportar de `@nutri-lens/shared` em Epic 3 quando dashboard receber dados reais.
- **R2-F5**: Resposta 401 silenciosa nos fetches de profile (dashboard e macro-display) — pre-existing pattern em toda a app. Requer infraestrutura global de token-refresh; endereçar em Epic 6 (observabilidade) ou Epic 3 com React Query + retry.

## Deferred from: code review of 1-9-biometric-authentication (2026-05-13)

- RLS ownership check em `PATCH /profile` — validação de propriedade depende apenas do RLS do Supabase definido na Story 1.4; pré-existente, não introduzido por esta story.
- Mock `expo-local-authentication` não cobre campo `error` de `authenticateAsync` (`'lockout'`, `'user_cancel'`, etc.) — cobertura incremental; comportamento funcional correto, não impacta produção.
- `LOCK_TIMEOUT_MS = 5 * 60 * 1000` hardcoded — intencional conforme Dev Notes; futura configurabilidade é concern do V2/Epic 10.

## Deferred from: code review of 1-8-lgpd-consent-privacy (2026-05-12)

- `nutritional_tables.contributed_by` FK para `auth.users` sem `ON DELETE SET NULL` — linha permanece com referência dangling após deleção da conta. Adicionar `ON DELETE SET NULL` na migration que cria a coluna.
- `consentVersion` hardcoded em 3 lugares (mobile, SQL DEFAULT, privacy-policy header) sem fonte única de verdade — aceitável para v1, mas ao incrementar versão é necessário atualizar os 3 pontos sincronizados.
- Token Supabase pode estar expirado ao pressionar "Concordo" em dispositivos lentos — erro genérico exibido em vez de prompt de re-autenticação. Risco baixo na prática; endereçar com `supabase.auth.getSession()` antes do fetch em futura iteração.

## Deferred from: code review of 1-8-lgpd-consent-privacy Round 2 (2026-05-12)

- **F-2**: Zombie auth user quando `admin.deleteUser` falha após RPC bem-sucedido — estratégia retry-only documentada no service. Solução adequada exige dead-letter queue ou flag admin para reprocessamento. Risco baixo v1.
- **F-10**: `consentVersion` sem fonte única mobile/API — ao incrementar versão requer deploy coordenado. API aceita versões no allowlist; mobile deve ser atualizado antes do API deprecar a versão antiga. Já registrado em Round 1.
- **F-13**: Privacy policy sem entry point para usuário não autenticado pré-cadastro (link ausente no sign-in screen) — escopo de UX, endereçar em Story 1.9+ ou iteração de UI do fluxo de auth.
- **F-17**: Double-tap em `handleConsent` antes do `setLoading` flushar — race condition rara em dispositivos lentos; solução via `useRef` guard. Impacto: segunda requisição de consent idempotente no servidor (sem dano). Risco baixo v1.

## Deferred from: code review of 1-1-monorepo-initialization (2026-05-05)

- `assets/icon.png` e diretório `assets/` inexistentes em `apps/mobile/app.json` — esperado em scaffold placeholder, resolver antes do primeiro build EAS.
- `android.adaptiveIcon.foregroundImage` ausente — necessário para EAS build Android, resolver antes de build de produção.
- `console.log` em `apps/api/src/main.ts` em vez de NestJS Logger — será substituído em Epic 6 (Sentry + structured logging).
- Race condition em `turbo dev` — shared pode não ter emitido dist antes da API iniciar na primeira inicialização fria. Mitigado pelo watch mode em uso normal.
- `NUTRI_LENS_VERSION` em `packages/shared/src/index.ts` duplica a versão do package.json — pode divergir silenciosamente em bumps de versão.
- `packages/shared` sem script `lint` — Turbo silenciosamente pula. Adicionar ao configurar tooling de linting.

## Deferred from: code review of 1-7-onboarding-profile-goals (2026-05-11)

- Activity multiplier hardcoded a 1.55 para todos os objetivos — sedentários recebem ~20% mais calorias do que o TDEE real. Coletar nível de atividade em futura iteração do onboarding.
- `is_minor` calculado uma vez na criação do perfil, nunca reavaliado — usuário que completou 18 anos permanece como menor indefinidamente. Adicionar recalculate em login quando `birth_year` indica maioridade recente.
- Dados de saúde (peso, altura, sexo biológico) passados via URL params no onboarding — expostos no histórico de navegação. Migrar para contexto/store em refactor futuro.
- `biological_sex` sem CHECK constraint no banco — adicionar `CHECK (biological_sex IN ('M', 'F'))` na tabela `user_profiles`.

## Deferred from: code review of 1-3-nestjs-api-scaffold.md (2026-05-06)
- Interceptor de Logging [apps/api/src/common/interceptors/logging.interceptor.ts]: O interceptor atual é apenas um passthrough. A implementação completa do logging estruturado está planejada para a Story 6.1.

## Deferred from: code review of 1-10-dashboard-goals-display (2026-05-13)

- F5 — `updateProfile` sem row-count check: não verifica se `.update().eq('id')` afetou alguma linha. RLS protege na prática (`id = auth.uid()`). Padrão pré-existente no projeto; ETag/row-version é roadmap V2.
- F14 — Token JWT expirado silencioso no dashboard: `fetch` com token expirado retorna 401, capturado pelo `catch` silencioso, usuário vê defaults sem feedback. Requer infraestrutura de token-refresh (Supabase `onAuthStateChange` + interceptor). Padrão pré-existente em toda a app mobile.
- F16 — Concurrent writes last-write-wins: `PATCH /profile` sem ETag ou `updated_at` check não detecta conflitos de edição simultânea em dois devices. Requer optimistic concurrency token — out of scope V1, roadmap V2.
