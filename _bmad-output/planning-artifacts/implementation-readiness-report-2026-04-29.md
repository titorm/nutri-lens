---
stepsCompleted: ["step-01-document-discovery", "step-02-prd-analysis", "step-03-epic-coverage-validation", "step-04-ux-alignment", "step-05-epic-quality-review", "step-06-final-assessment"]
documentsIncluded:
  prd: "_bmad-output/planning-artifacts/prd.md"
  architecture: "_bmad-output/planning-artifacts/architecture.md"
  epics: null
  ux: null
---

# Implementation Readiness Assessment Report

**Date:** 2026-04-29
**Project:** nutri-lens

---

## PRD Analysis

### Functional Requirements

**Autenticação e Gestão de Conta**
- FR1: Usuário pode criar conta com email e senha
- FR2: Usuário pode autenticar via OAuth (Google)
- FR3: Usuário pode habilitar autenticação biométrica (Face ID / Touch ID) para desbloqueio do app
- FR4: Usuário pode recuperar acesso à conta em novo dispositivo usando senha para re-derivar a chave de criptografia
- FR5: Usuário pode excluir sua conta e todos os dados associados de forma completa e irreversível
- FR6: Usuário pode acessar a política de privacidade a partir do app a qualquer momento
- FR7: Usuário pode fornecer consentimento explícito para coleta de dados de saúde durante o onboarding

**Configuração de Perfil e Objetivos**
- FR8: Usuário pode configurar perfil de saúde básico (peso, altura, sexo biológico, objetivo nutricional)
- FR9: Usuário recebe sugestão automática de metas nutricionais diárias com base no perfil configurado
- FR10: Usuário pode definir metas nutricionais manualmente (calorias, proteína, carboidratos, gordura; sódio e fibra opcionais)
- FR11: Usuário pode configurar quais macros deseja visualizar como prioridade no dashboard (modo simples: uma macro visível)
- FR12: Sistema restringe automaticamente módulo de sugestões e recomendações para usuários menores de 18 anos, sem bloquear tracking e logging

**Importação e Captura de Dados**
- FR13: Usuário pode importar NFC-e via URL para captura em lote de produtos
- FR14: Sistema processa importação de NFC-e de forma assíncrona, retornando confirmação imediata ao usuário
- FR15: Usuário recebe notificação in-app quando processamento de NFC-e é concluído, indicando quantos produtos foram adicionados
- FR16: Usuário pode fotografar o rótulo de um produto para extração automática da tabela nutricional via OCR
- FR17: Usuário pode buscar produto por código EAN para consulta automática na base OpenFoodFacts
- FR18: Usuário pode registrar produto manualmente como entrada isolada (não compartilhada com a biblioteca pública)
- FR19: Usuário pode estimar macros de uma refeição fotografando o prato (V1.5; resultado exibido sempre como "estimativa")

**Biblioteca de Produtos e Receitas**
- FR20: Usuário pode buscar produto na biblioteca colaborativa pública por nome ou EAN
- FR21: Usuário visualiza a fonte dos dados nutricionais de cada produto (OpenFoodFacts / OCR / manual / estimativa)
- FR22: Sistema calcula automaticamente média nutricional para produtos genéricos a partir das entradas verificadas da biblioteca
- FR23: Usuário pode criar receita composta indicando ingredientes em gramas ou mililitros
- FR24: Sistema calcula e exibe o perfil nutricional agregado de uma receita com base nos ingredientes
- FR25: Usuário pode adicionar metadados a ingredientes de receita (temperos e adições de zero kcal) sem impacto no cálculo calórico
- FR26: Usuário vê badge de confiança no produto quando três ou mais fontes concordantes confirmam os dados nutricionais
- FR27: Usuário pode reportar dado nutricional incorreto em qualquer tabela nutricional
- FR28: Usuário pode consultar lista de produtos pendentes de foto após importação de NFC-e
- FR29: Sistema preserva rastreabilidade por lote do produto (número de lote opcional na tabela nutricional)

**Registro de Consumo**
- FR30: Usuário pode registrar consumo de produto da biblioteca com quantidade em gramas ou mililitros
- FR31: Usuário pode registrar consumo de alimento genérico (usando a média calculada da biblioteca)
- FR32: Usuário pode registrar consumo de receita composta como uma entrada de refeição
- FR33: Usuário visualiza impacto projetado no total diário antes de confirmar o registro de consumo
- FR34: Usuário pode registrar uma refeição em até 10 segundos (quick log) a partir da tela principal
- FR35: Usuário pode editar ou excluir registros de consumo do dia atual
- FR36: Usuário pode registrar consumo em datas anteriores para correção do histórico

**Dashboard e Progresso**
- FR37: Usuário visualiza resumo diário consolidado de consumo versus metas (calorias, proteína, carboidratos, gordura)
- FR38: Usuário recebe alerta empático quando atinge 80% do limite de qualquer macro rastreada
- FR39: Usuário visualiza indicador de déficit ou excesso diário com mensagem de recuperação, nunca punitiva
- FR40: Usuário visualiza progresso das metas nutricionais no widget da tela inicial do dispositivo
- FR41: Usuário pode acessar histórico de consumo dos últimos 30 dias (plano gratuito) ou ilimitado (plano pago)
- FR42: Usuário pode acessar analytics básicos de consumo com visão diária

**Notificações**
- FR43: Usuário recebe notificação push quando NFC-e é processada com sucesso
- FR44: Usuário recebe notificação push quando há produtos da NFC-e pendentes de foto
- FR45: Usuário recebe notificação push quando se aproxima do limite de qualquer macro rastreada
- FR46: Usuário recebe notificação gentil de reengajamento após 3 dias sem registrar qualquer consumo
- FR47: Usuário recebe notificação de lembrete diário de registro no horário configurado

**Planos e Pagamentos**
- FR48: Usuário pode ativar período de teste gratuito de 7 dias do plano pago no momento do cadastro
- FR49: Usuário recebe mensagem empática de transição ao ser rebaixado do plano pago para o gratuito após o trial
- FR50: Usuário pode assinar plano pago via cartão de crédito (Stripe) ou PIX
- FR51: Usuário do plano pago acessa analytics avançados, insights inteligentes, sugestões de receitas curadas e histórico ilimitado
- FR52: Usuário do plano pago pode exportar histórico completo de dados (V3+)

**Funcionalidades Profissionais — V2**
- FR53: Nutricionista pode criar conta profissional com validação automática via API do CFN por número de CRN
- FR54: Sistema re-valida periodicamente o status do CRN de contas profissionais ativas no CFN
- FR55: Nutricionista pode configurar metas nutricionais personalizadas para cada paciente
- FR56: Paciente pode conceder consentimento explícito para compartilhar dados com nutricionista específico
- FR57: Paciente pode revogar acesso do nutricionista a seus dados a qualquer momento, com efeito imediato
- FR58: Paciente pode visualizar log de quando o nutricionista acessou seus dados
- FR59: Nutricionista visualiza dashboard web com pacientes ordenados por necessidade de atenção
- FR60: Nutricionista visualiza indicador de aderência de cada paciente (dias com registro / total de dias)
- FR61: Nutricionista pode enviar lembrete de registro para paciente específico diretamente pelo app
- FR62: Nutricionista pode acessar e decifrar dados de consumo do paciente exclusivamente com autenticação biométrica ativa

**Operações e Monitoramento do Sistema**
- FR63: Sistema executa verificação de saúde diária do extrator SEFAZ com três recibos de teste rotativos
- FR64: Sistema disponibiliza fila de reprocessamento automático para jobs NFC-e e OCR com até 3 tentativas
- FR65: Sistema move jobs com falha persistente para dead letter queue e aciona alerta para investigação manual
- FR66: Operador recebe alerta quando taxa de sucesso do extrator SEFAZ cai abaixo de 90%
- FR67: Operador recebe alertas escalonados de uso de storage do Supabase (60%, 80%, 95%)
- FR68: Sistema aplica circuit breaker na API de OCR após falhas consecutivas
- FR69: Operador pode reprocessar jobs da dead letter queue após corrigir a causa raiz
- FR70: Sistema aplica fallback automático para OCR via prompt quando extrator SEFAZ falha
- FR71: Sistema registra logs estruturados de todas as operações de ingestão para diagnóstico via GCP

**Qualidade e Integridade de Dados**
- FR72: Sistema aplica threshold mínimo de concordância entre fontes antes de incluir dado OCR nas médias
- FR73: Sistema contribui automaticamente resultados de OCR verificados de volta para OpenFoodFacts (V1.5)
- FR74: Sistema exibe badge de fonte de dados em cada entrada nutricional (OpenFoodFacts / OCR / manual / estimativa)
- FR75: Usuário pode buscar produto com autocomplete com resultados em até 300ms após pausa de digitação

**Conformidade e Privacidade**
- FR76: Sistema armazena dados sensíveis de saúde com criptografia em repouso; dados compartilhados com profissional armazenados exclusivamente como ciphertext
- FR77: Sistema coleta e armazena a idade do usuário durante onboarding para aplicação de restrições a menores server-side

**Total FRs: 77**

---

### Non-Functional Requirements

**Performance**
- NFR-P1: Endpoint `/dashboard/summary` responde em menos de 2 segundos para qualquer usuário com até 1 ano de histórico
- NFR-P2: Autocomplete de produtos retorna resultados em até 300ms após pausa de digitação (debounced)
- NFR-P3: OCR de rótulo (ponta a ponta) completa em menos de 5 segundos; acima de 8 segundos exibe mensagem de progresso empática
- NFR-P4: Importação de NFC-e retorna `202 Accepted` imediatamente; notificação in-app chega em até 60 segundos após conclusão do job
- NFR-P5: App inicializa e atinge tela principal em menos de 3 segundos em dispositivos dentro dos requisitos mínimos

**Segurança**
- NFR-S1: Todos os dados em trânsito trafegam exclusivamente via TLS 1.2+
- NFR-S2: Dados sensíveis de saúde são criptografados em repouso no Supabase
- NFR-S3: Dados compartilhados entre paciente e nutricionista armazenados como ciphertext; servidor não possui capacidade de decriptação (E2EE — V2)
- NFR-S4: Chaves E2EE derivadas no cliente via PBKDF2/Argon2, armazenadas no secure enclave via `expo-secure-store`; nunca trafegam em plaintext
- NFR-S5: Conta profissional exige autenticação biométrica como gatilho de decriptação (V2)
- NFR-S6: Transações de pagamento processadas via Stripe (PCI-DSS compliant); servidor nunca armazena dados de cartão
- NFR-S7: Rate limiting aplicado nos endpoints de NFC-e e OCR para prevenir abuso de custo
- NFR-S8: Logs de auditoria de acesso a dados de paciente por nutricionista são imutáveis e visíveis ao paciente (V2)

**Confiabilidade**
- NFR-R1: BullMQ processa jobs NFC-e e OCR com retry automático de até 3 tentativas com backoff exponencial
- NFR-R2: Jobs com falha persistente movidos para DLQ; operador alertado em até 5 minutos
- NFR-R3: Circuit breaker da API de OCR pausa a fila após 5 falhas consecutivas; reativação requer ação manual
- NFR-R4: SEFAZ health check executa diariamente com 3 recibos rotativos; alerta se taxa de sucesso < 90%
- NFR-R5: Falhas do extrator SEFAZ em jobs individuais ativam fallback automático para OCR via prompt
- NFR-R6: Consumo de storage monitorado com alertas escalonados em 60%, 80% e 95%

**Escalabilidade**
- NFR-SC1: Backend (GCP Cloud Run) escala horizontalmente; target de 10.000 usuários ativos mensais até 12 meses pós-lançamento
- NFR-SC2: Fila BullMQ suporta picos de ingestão sem degradar tempo de resposta da API
- NFR-SC3: Biblioteca colaborativa cacheada localmente via React Query com persistência — acessível offline
- NFR-SC4: Endpoint `/dashboard/summary` usa agregação server-side em única requisição

**Integração**
- NFR-I1: OpenFoodFacts consultado por EAN com timeout de 5 segundos; fallback automático para OCR se indisponível
- NFR-I2: API do CFN consultada por CRN com cache de 30 dias; circuit breaker após 3 falhas; conta aceita como "validação pendente" durante indisponibilidade (V2)
- NFR-I3: Contribuições de OCR verificado enviadas à OpenFoodFacts após atingir threshold de concordância (V1.5)
- NFR-I4: Extrator SEFAZ-SC usa Strategy Pattern (cheerio); adição de novos estados não requer reescrita do núcleo

**Total NFRs: 27**

---

### Additional Requirements

**Constraints & Assumptions**
- Plataformas alvo: iOS 16.0+ e Android 8.0+
- Desenvolvedor solo (Tito) — stack unificado TypeScript (React Native + NestJS)
- Stripe + PIX como métodos de pagamento; Boleto fora de escopo para V1
- App Store compliance: sem medical claims, age rating 4+, IAP via Stripe (externo ao Apple/Google)
- Sem requisitos HIPAA/FDA — jurisdição brasileira apenas; LGPD aplicável
- Biometria obrigatória para profissionais (gatilho de decriptação), opcional para consumidores
- Distribuição inicial via TestFlight/Internal Track; public stores após validação do founder

**Restrições Técnicas**
- Expo SDK managed → CNG apenas quando necessário
- `expo-local-authentication` + `expo-secure-store` para biometria e chaves
- NFC-e parsing via cheerio (Strategy Pattern); SEFAZ-SC primário, outros estados best-effort
- OpenFoodFacts como fonte primária da biblioteca; seed é pré-requisito de lançamento (não pós-lançamento)
- E2EE: PBKDF2/Argon2 para derivação de chaves; libsodium secretbox ou Web Crypto API

**Regras de Negócio Críticas**
- "Capture Once, Use Forever" — produto escaneado uma vez fica permanentemente na biblioteca pessoal e colaborativa
- Manual entries são isoladas da biblioteca pública (não influenciam médias nem contribuições)
- Dados OCR exigem threshold mínimo de concordância antes de entrar nas médias colaborativas
- Estimativas de foto devem sempre ser exibidas com label "estimativa" — nunca como dado verificado
- Sugestões/recomendações bloqueadas para menores de 18 anos (server-side enforcement)
- CFN validation por CRN (não nome) para evitar conflito social name vs. registered name

---

### PRD Completeness Assessment

O PRD está **bem estruturado e completo** para um documento de produto. Pontos de atenção:

**Pontos Fortes:**
- 77 FRs numerados com cobertura completa de todas as jornadas descritas
- NFRs com valores mensuráveis (latências, thresholds, percentuais)
- Escopo por fase (V1/V1.5/V2/V3+) claramente delimitado
- Jornadas de usuário com failure modes explícitos
- Regras de negócio domain-specific bem documentadas (LGPD, CFN, SEFAZ)

**Lacunas Observadas (impacto na prontidão):**
1. **FR52 e FR51:** "Sugestões de receitas curadas" e "insights inteligentes" do plano pago não têm FRs detalhados — apenas mencionados no escopo do plano pago
2. **FR19 (V1.5) e FR73 (V1.5):** Estão na lista de FRs V1 mas são features V1.5 — pode causar confusão de escopo nas stories
3. **Sem FRs para onboarding flow**: O fluxo de onboarding (2 minutos, duas vias de entrada) é descrito como jornada mas não tem FRs atômicos correspondentes além do FR8/FR9
4. **Epics & Stories ausentes**: Sem breakdown em histórias, a rastreabilidade FR→implementação não é verificável

---

## Epic Coverage Validation

### Status: DOCUMENTO DE EPICS NÃO ENCONTRADO

Nenhum arquivo de Epics & Stories foi encontrado em `_bmad-output/planning-artifacts/`. Este é um bloqueio crítico para a validação completa de rastreabilidade.

### Coverage Matrix

| FR Number | PRD Requirement (resumida) | Epic Coverage | Status |
|---|---|---|---|
| FR1–FR77 | Todos os 77 requisitos funcionais | **NENHUM ÉPICO ENCONTRADO** | ❌ NÃO RASTREÁVEL |

### Missing FR Coverage (TODOS os 77 FRs)

**CRÍTICO — 100% dos FRs sem cobertura rastreável em Epics/Stories:**

**Bloco Auth & Conta (FR1–FR7):** Criação de conta, OAuth Google, biometria, recuperação de chave, exclusão de conta, política de privacidade, consentimento LGPD

**Bloco Perfil & Objetivos (FR8–FR12):** Setup de perfil, sugestão automática de metas, metas manuais, modo simples (macro única), restrição menores

**Bloco Captura de Dados (FR13–FR19):** NFC-e import async, confirmação imediata, notificação conclusão, OCR label, EAN/OpenFoodFacts, entrada manual isolada, estimativa por foto (V1.5)

**Bloco Biblioteca (FR20–FR29):** Busca por nome/EAN, badge de fonte, média genérica, receita composta, cálculo macro agregado, metadados zero-kcal, badge confiança 3-fontes, report dado incorreto, produtos pendentes foto, rastreabilidade por lote

**Bloco Consumo (FR30–FR36):** Log por quantidade, log genérico, log de receita, preview de impacto pré-confirmação, quick log ≤10s, editar/excluir, log em datas anteriores

**Bloco Dashboard (FR37–FR42):** Resumo diário consolidado, alerta 80%, indicador déficit/excesso, widget, histórico 30d/ilimitado, analytics diário

**Bloco Notificações (FR43–FR47):** NFC-e processada, produtos pendentes, alerta macro, reengajamento 3 dias, lembrete diário

**Bloco Planos & Pagamentos (FR48–FR52):** Trial 7 dias, downgrade empático, Stripe + PIX, features pago, exportação (V3+)

**Bloco Profissional V2 (FR53–FR62):** Validação CFN/CRN, re-validação periódica, metas por paciente, consentimento E2EE, revogação acesso, log de acesso, dashboard web, indicador aderência, lembrete para paciente, biometria obrigatória pro

**Bloco Ops & Monitoramento (FR63–FR71):** Health check SEFAZ, filas BullMQ retry, DLQ + alerta, alerta <90% SEFAZ, alertas storage 60/80/95%, circuit breaker OCR, reprocessamento DLQ, fallback OCR automático, logs estruturados GCP

**Bloco Qualidade de Dados (FR72–FR75):** Threshold concordância, contribuição OpenFoodFacts (V1.5), badge fonte, autocomplete 300ms

**Bloco Conformidade (FR76–FR77):** E2EE + ciphertext, coleta idade server-side

### Coverage Statistics

- **Total PRD FRs:** 77
- **FRs cobertos em Epics:** 0
- **Percentual de cobertura:** 0%
- **Status:** 🚨 BLOQUEIO CRÍTICO — Epics & Stories devem ser criados antes de iniciar implementação


---

## UX Alignment Assessment

### UX Document Status

**Não encontrado** — nenhum arquivo `*ux*.md` existe em `_bmad-output/planning-artifacts/`.

### UX Is Implied: YES (Alta Criticidade)

O PRD descreve extensivamente requisitos de UI/UX:
- Design system definido: **Dark Glassmorphism** com `BlurView`, `NativeWind`, `bg-white/10`, `backdrop-blur-3xl`
- Componentes específicos descritos: widget de home screen, dashboard com barras de progresso, quick log em ≤10s, preview de impacto pré-confirmação
- Interações detalhadas: optimistic UI para sliders/dials, autocomplete com debounce 300ms
- Fluxos onboarding: duas vias de entrada (NFC-e e câmera/produto), configuração de perfil em <2min
- Modo simples (single-macro) para usuários Maria-tipo
- Tons de alerta: empático nunca punitivo
- Dashboard web para nutricionistas (V2): "máximo 2 cliques para informação crítica"

### Alignment Issues

| Área | PRD Exige | Arquitetura Suporta | UX Documenta | Status |
|---|---|---|---|---|
| Dark Glassmorphism | ✅ Definido no PRD | ✅ Mencionado (NativeWind + BlurView) | ❌ Sem spec | ⚠️ Sem guia visual |
| Quick Log ≤10s | ✅ FR34 | ✅ React Query cache | ❌ Sem fluxo UX | ⚠️ Fluxo não especificado |
| Preview pré-confirmação | ✅ FR33 | ✅ Supabase RPC macro calc | ❌ Sem wireframe | ⚠️ Sem spec de interação |
| Optimistic UI (sliders) | ✅ project-context.md | ✅ React Query mutation | ❌ Sem spec | ⚠️ Comportamento indefinido |
| Widget iOS/Android | ✅ FR40 | ✅ WidgetKit/Expo mencionado | ❌ Sem spec visual | ⚠️ Layout do widget indefinido |
| Dashboard web (V2) | ✅ Journey Dr. Camila | ❌ Não detalhada na architecture | ❌ Sem wireframe | 🚨 Gap arquitetural + UX |
| Badge de fonte/confiança | ✅ FR21, FR26, FR74 | Implícito | ❌ Sem spec visual | ⚠️ Padrão visual indefinido |
| Alerta 80% empático | ✅ FR38 | Implícito via notifications | ❌ Sem copy/tom | ⚠️ Tom de voz indefinido |

### Warnings

- **⚠️ AVISO:** App mobile consumer-facing sem documento UX formal. Risco de inconsistência visual entre stories implementadas por iterações separadas.
- **⚠️ AVISO:** Design system Dark Glassmorphism mencionado mas não especificado (tokens de cor, tipografia, espaçamento, componentes base).
- **🚨 CRÍTICO (V2):** Dashboard web para nutricionistas sem arquitetura frontend definida (Next.js? Expo web? App separado?). Ambiguidade bloqueia stories de V2.
- **⚠️ AVISO:** Tom de voz e copy das mensagens empáticas (alertas, reengajamento, downgrade) não documentados — risco de inconsistência entre componentes.


---

## Epic Quality Review

### Status: NENHUM EPIC OU STORY ENCONTRADO

Como o documento de Epics & Stories não existe, a revisão de qualidade não pode ser executada. Entretanto, com base nos requisitos do PRD (77 FRs, 4 fases de desenvolvimento, 4 jornadas de usuário), é possível projetar o que os Epics deveriam conter e documentar os riscos de estrutura caso sejam criados de forma equivocada.

### Violations Preventivas a Evitar na Criação dos Epics

#### 🔴 Riscos Críticos (se epics forem mal estruturados)

1. **Epic técnico sem valor de usuário:** "Setup NestJS + Supabase schema" não é um epic válido. Deve ser "Usuário consegue criar conta e ver dashboard vazio" — que por consequência exige o setup técnico.

2. **Forward dependency no Epic de NFC-e:** A feature de NFC-e async (FR13–FR15) depende de filas BullMQ, mas o usuário pode receber o `202 Accepted` sem que o processamento esteja completo. O epic de NFC-e não pode depender do epic de produto library estar finalizado.

3. **Epic de produto library mal sequenciado:** A biblioteca colaborativa (FR20–FR29) deve existir *antes* do epic de consumo logging (FR30–FR36) — se a ordem for invertida, stories de consumo dependem de um epic futuro.

4. **E2EE como bloqueio transversal:** O requisito de criptografia em repouso (NFR-S2, FR76) pode ser interpretado como pré-requisito de *todos* os outros epics, quando na verdade deve ser uma story dentro do epic de Auth/Conta, com migrations posteriores de outros dados.

#### 🟠 Riscos Maiores

5. **Story sizing de OCR e NFC-e:** Essas features envolvem integração externa (SEFAZ, LLM API), filas, fallbacks e health checks. Se colocadas em uma única story, são inimplementáveis de forma independente. Devem ser divididas em pelo menos: (a) ingestão/submissão, (b) processamento e fallback, (c) notificação ao usuário.

6. **Quick Log (FR34) sem prerequisite claro:** "Registrar refeição em ≤10s" requer que biblioteca de produtos, histórico de consumos recentes e otimistic UI estejam funcionando. Uma story de quick log sem essas dependências estabelecidas é tecnicamente incompleta.

7. **Dashboard web V2 (FR59) sem arquitetura frontend:** Não está definido se o web dashboard é Next.js standalone, Expo web, ou outra stack. Uma story para dashboard web não pode ser escrita sem essa decisão.

#### 🟡 Preocupações Menores

8. **Escopo V1 vs V1.5 misturado nos FRs:** FR19 e FR73 são V1.5 mas aparecem na numeração sequencial junto com V1. Os epics precisam classificar explicitamente qual fase cada story pertence.

9. **Greenfield setup story:** Como é projeto greenfield, o primeiro story do Epic 1 deve ser "Setup do monorepo (Expo + NestJS) a partir do template configurado" — conforme checklist do step-05.

### Best Practices Compliance (Projetado)

| Critério | Status Projetado | Risco |
|---|---|---|
| Epics entregam valor de usuário | ❓ Indefinido | Alto — sem epics para validar |
| Epics independentes sequencialmente | ❓ Indefinido | Alto — dependências NFC-e ↔ library ↔ consumo são complexas |
| Stories com AC em BDD | ❓ Indefinido | Médio |
| Database tables criadas quando necessário | ❓ Indefinido | Alto — schema Supabase pode ser criado "upfront" erroneamente |
| Traceabilidade FR→Story | ❌ Impossível | Crítico — sem epics |
| Setup story greenfield presente | ❓ Indefinido | Médio |


---

## Summary and Recommendations

### Overall Readiness Status

# 🚨 NOT READY — Implementação bloqueada por gaps críticos

---

### Critical Issues Requiring Immediate Action

| # | Severidade | Issue | Impacto |
|---|---|---|---|
| 1 | 🔴 CRÍTICO | **Epics & Stories inexistentes** — 0% de cobertura dos 77 FRs | Sem histórias, não há como iniciar desenvolvimento estruturado |
| 2 | 🔴 CRÍTICO | **Documento UX ausente** — design system Dark Glassmorphism não especificado | Implementação visual inconsistente entre componentes/stories |
| 3 | 🔴 CRÍTICO | **Dashboard web V2 sem arquitetura frontend definida** — stack não decidida (Next.js? Expo web?) | Stories de FR59 e Dr. Camila journey bloqueadas |
| 4 | 🟠 MAIOR | **FR19 e FR73 classificados como V1 mas são V1.5** — risco de escopo creep no MVP | Equipe pode implementar V1.5 features no V1 sprint |
| 5 | 🟠 MAIOR | **Onboarding flow sem FRs atômicos** — apenas descrito em jornada narrativa | Stories de onboarding terão ACs ambíguas |
| 6 | 🟠 MAIOR | **FR51/FR52 (features plano pago) sem FRs detalhados** — "insights inteligentes" e "sugestões curadas" sem especificação | Escopo do plano pago indefinido para implementação |
| 7 | 🟡 MENOR | **Tom de voz das mensagens empáticas não documentado** | Inconsistência de copy entre stories |

---

### Recommended Next Steps

**Passo 1 — Crítico (bloqueante):** Criar documento de Epics & Stories usando o skill `bmad-create-epics-and-stories`
- Input: PRD (`prd.md`) + Architecture (`architecture.md`)
- Garantir sequência correta: Auth → Perfil → Biblioteca → Captura → Consumo → Dashboard → Notificações → Pagamento
- Separar V1, V1.5, V2 em epics distintos
- Primeiro story do Epic 1 deve ser setup do monorepo (greenfield)

**Passo 2 — Crítico (bloqueante para coerência visual):** Criar documento UX/Design System usando skill `bmad-create-ux-design`
- Especificar tokens de design: cores Dark Glassmorphism, tipografia, espaçamentos
- Wireframes dos flows críticos: onboarding, dashboard, quick log, NFC-e import, OCR scan
- Definir padrão visual para badges (fonte, confiança), alertas e estados empty/loading

**Passo 3 — Crítico (desbloqueia V2):** Decidir e documentar stack do dashboard web
- Decisão necessária: Next.js standalone app vs Expo web vs outra solução
- Adicionar seção à `architecture.md` com decisão e justificativa
- Criar epic separado para V2 web dashboard após decisão

**Passo 4 — Recomendado (melhora rastreabilidade do PRD):** Complementar FRs faltantes no PRD
- Adicionar FRs atômicos para o fluxo de onboarding (entre FR7 e FR8 — os passos da tela)
- Detalhar FR51 (features plano pago) em sub-requisitos mensuráveis
- Marcar explicitamente FR19 e FR73 como `[V1.5]` no documento

**Passo 5 — Recomendado:** Após criação dos Epics, re-executar este assessment para verificar cobertura

---

### Final Note

Este assessment identificou **7 issues** em **4 categorias** (Epics/Cobertura, UX, Arquitetura, PRD). O PRD e a Architecture individualmente estão bem estruturados — o PRD possui 77 FRs numerados e 27 NFRs mensuráveis, e a architecture define stack, padrões e decisões técnicas. O bloqueio principal é a ausência do breakdown em Epics & Stories, que é o artefato que traduz os requisitos em trabalho implementável. Sem ele, qualquer desenvolvimento que começar agora será ad-hoc e não rastreável aos requisitos.

**Recomendação executiva: criar Epics & Stories antes de qualquer linha de código.**

---

*Assessment conduzido em 2026-04-29 | Documentos avaliados: prd.md (52.2KB, 77 FRs), architecture.md (23.5KB) | Documentos ausentes: epics, UX*
