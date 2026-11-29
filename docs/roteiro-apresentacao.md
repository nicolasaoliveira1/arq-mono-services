# Roteiro de Apresentação (Dividido para 3 Pessoas)

> **Integrantes:** Abner Bergmüller, Lucas Roldão e Nicolas Oliveira  
> **Dica:** Antes de ensaiar, leiam o [Resumo do Projeto](resumo-projeto.md). Os blocos abaixo cobrem todos os critérios cobrados pelo professor de forma curta e direta.

---

## Parte 1 — Abner Bergmüller
**Tema:** Proposta da startup, estrutura de pastas e regras do monolito modular.

**O que mostrar na tela:**
- Árvore de pastas do `monolith/` aberta no VS Code (`src/modules/`, `src/shared/`, `src/database/`, `app.module.ts`, `main.ts`, `package.json`, `Dockerfile`).
- Diagrama em `docs/arquitetura-monolito.md`.

**O que falar:**
- Apresentar o cenário: time de 4 devs, orçamento curto e 1 mês para lançar o **Sistema de Agendamento em Clínica**.
- Explicar a organização modular: 5 módulos por domínio (`pacientes`, `profissionais`, `agenda`, `consultas` e `notificacoes`), utilitários transversais em `shared/` (`AuthGuard` e `AppLoggerService`), uma única conexão em `database/`, um único `main.ts`, um único `package.json` e um único `Dockerfile`.
- Destacar as **regras obrigatórias**: cada módulo é dono exclusivo das suas tabelas e só conversa com outro módulo através do **service público** (ninguém acessa repository/entity de outro módulo).

---

## Parte 2 — Lucas Roldão
**Tema:** Caminho da requisição principal + as 3 vantagens provadas no código.

**O que mostrar na tela:**
- `monolith/src/modules/consultas/consultas.controller.ts` e `consultas.service.ts`.
- Terminal rodando `npm run start` em `monolith/`.

**O que falar:**
- Mostrar o **fluxo principal (Paciente agenda uma consulta)**:
  `POST /consultas` → `ConsultasController.agendar()` → `ConsultasService.agendar()` → `PacientesService.buscarPorId()` → `ProfissionaisService.buscarPorId()` → `AgendaService.reservarHorario()` → grava `Consulta` → `NotificacoesService.enviarConfirmacao()`.
- Reforçar que **todas as setas são chamadas de função em memória**, dentro do mesmo processo (zero HTTP interno).
- **Provar as 3 vantagens direto no código:**
  1. **Transação única (ACID):** mostrar `this.dataSource.transaction(async (manager) => ...)` em `consultas.service.ts`. Explicar que se `notificacoes` falhar (`simularErroNotificacao: true`), a consulta e a reserva da agenda são desfeitas automaticamente.
  2. **Execução simples:** um único comando (`npm run start`) sobe a aplicação inteira já com banco e dados de seed.
  3. **Debug fácil:** todos os passos saem em sequência com o mesmo `traceId` no log e um único breakpoint em `ConsultasController.agendar()` acompanha a requisição inteira com *Step Into*.

---

## Parte 3 — Nicolas Oliveira
**Tema:** Marcação de corte (`✂️`), justificativa e comparação prática com Microsserviços (Aula 12).

**O que mostrar na tela:**
- Diagrama com `notificacoes ✂️` em `docs/arquitetura-monolito.md`.
- Pasta `microservices/` (`clinica-core-service`, `notificacoes-service` e `docker-compose.yml`).
- `microservices/clinica-core-service/src/clients/notificacoes-http.client.ts` e `consultas.service.ts`.

**O que falar:**
- **Corte `✂️` e justificativa:** escolhemos **`notificacoes ✂️`** porque tem perfil de escala diferente (picos de envio de lembretes) e integra com provedores externos instáveis (e-mail/SMS/WhatsApp), podendo ser isolado e escalado sozinho.
- **Comparação prática (Aula 12):** mostrar que já extraímos `notificacoes` em `microservices/` com **banco por serviço** (`clinica-core.sqlite` e `notificacoes.sqlite`) e API versionada (`/v1/notificacoes`), e apontar o que a rede acrescentou:
  - Perdemos a transação única ACID → precisamos conviver com **estado intermediário** (`PENDENTE_REENVIO`) ou **compensação manual** (liberar horário + cancelar consulta).
  - Ganhamos complexidade de rede → **timeout, retry, idempotência (`X-Idempotency-Key`) e `X-Correlation-Id`** nos logs entre processos.
  - Mais custo operacional → 2 processos, 2 `Dockerfile`, 2 bancos e `docker-compose.yml`.
- **Fechamento para a diretoria:** pelos sinais da Aula 12 (time pequeno, domínio em descoberta e sem dor de escala ainda), começar no **Monolito Modular** é a escolha certa — e já deixa o corte `✂️` pronto para o futuro.
