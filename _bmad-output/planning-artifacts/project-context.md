# Contexto do Projeto (project-context.md)

## 1. Visão Geral do Produto

Aplicativo mobile de inteligência nutricional baseado no conceito "Capture Once, Use Forever". O foco arquitetural exclui a gestão de estoque, priorizando a extração automatizada de tabelas nutricionais via NFC-e (Nota Fiscal de Consumidor Eletrônica, com foco inicial em SEFAZ-SC) e Visão Computacional, alimentando uma biblioteca pessoal de referência para montagem de receitas compostas.

## 2. Stack Tecnológica Base

- **Frontend Mobile:** React Native (Expo SDK) configurado para roteamento nativo (Expo Router).
- **Estilização UI:** NativeWind (Tailwind CSS) suportando o design system _Dark Glassmorphism_.
- **Backend/API:** NestJS.
- **Banco de Dados & BaaS:** Supabase (PostgreSQL relacional, Auth, Storage e RPCs).
- **Linguagem Padrão:** TypeScript em todo o monorepo (`strict: true` mandatário).

## 3. Padrões Arquiteturais e de Projeto

- **Padrão Strategy (Ingestão de Dados):** Encapsulamento das regras de extração através do contrato `ReceiptExtractorStrategy`.
  - `SefazHtmlExtractor`: Parsing de DOM em URLs públicas usando `cheerio`.
  - `VisionOcrExtractor`: Extração de imagens/PDFs delegada a LLMs multimodais.
- **Padrão Composite (Modelagem Alimentar):** Estruturação de `receitas_pessoais` como agregadores. Ingredientes com impacto calórico (`biblioteca_produtos`) e metadados livres (temperos e adições de 0 kcal) são processados no lado do banco via transações atômicas e RPCs (`calculate_recipe_macros`).
- **Clean Architecture no NestJS:** Isolamento em Módulos, Services (Lógica de Domínio) e Controllers. Uso estrito de DTOs para validação de payload e Mappers para comunicação com a camada de persistência.

## 4. Diretrizes de Codificação (Code Rules)

1. **Princípios Base:** Cumprimento rigoroso de SOLID e DRY. Proibida a duplicação de lógica de extração ou cálculo de macros.
2. **Tratamento de Fluxo:** Utilização mandatória do padrão de _Early Return_ (Bouncer Pattern) para evitar aninhamento estrutural (Ifs encadeados).
3. **Resiliência e Tratamento de Exceções:** Todos os fluxos de I/O (Requisições HTTP à SEFAZ, chamadas a APIs de IA e transações no Supabase) devem possuir blocos `try/catch/finally` explícitos.
4. **Tipagem:** Inferência implícita (`any`) é proibida. Contratos de interfaces para payloads, repostas de API e esquemas de banco devem estar alinhados e centralizados.
5. **Comentários:** Exclusivos para documentação de expressões regulares complexas ou lógicas de domínio não evidentes pela tipagem. O código deve ser autodocumentável através da nomenclatura de variáveis e métodos.

## 5. Diretrizes de Interface (UI/UX)

- Adoção de componentes React Funcionais (Hooks).
- Design System: _Dark Glassmorphism_.
- Implementação visual exige o uso de `BlurView` do Expo para fundos translúcidos e utilitários do NativeWind para controle preciso de opacidade (`bg-white/10`, `backdrop-blur-3xl`, `border-white/20`).
- Atualização otimista (Optimistic UI) para interações de slider/dial na montagem do consumo diário.

## 6. Fluxo de Trabalho (BMAD)

- O desenvolvimento deve ser estritamente modular, focado na resolução sequencial de _Stories_.
- O agente (Claude Code) deve referenciar este documento antes de gerar novas implementações, garantindo a validação de contratos TypeScript e o acoplamento correto entre o Expo (Client) e o NestJS (Server) utilizando instâncias padronizadas do Axios ou TanStack Query.
