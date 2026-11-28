# Caminho de uma Requisição — Paciente Agenda uma Consulta

## 1. No Monolito Modular (`monolith/`)

Todas as setas abaixo são **chamadas de função dentro do mesmo processo** (sem rede, sem HTTP interno, sem fila):

```text
POST /consultas
  → AuthGuard.canActivate()                             [shared/auth/auth.guard.ts]
  → ConsultasController.agendar()                       [modules/consultas/consultas.controller.ts]
    → ConsultasService.agendar()                        [modules/consultas/consultas.service.ts]
      → PacientesService.buscarPorId()                  [modules/pacientes/pacientes.service.ts]
      → ProfissionaisService.buscarPorId()              [modules/profissionais/profissionais.service.ts]
      → dataSource.transaction(manager => ...)          [TRANSAÇÃO ÚNICA ACID no clinica.sqlite]
          → AgendaService.reservarHorario(manager)      [modules/agenda/agenda.service.ts]
          → manager.save(Consulta)                      [tabela própria: consultas]
          → NotificacoesService.enviarConfirmacao(manager) [modules/notificacoes/notificacoes.service.ts]
```

### O que isso garante:
- **Latência mínima:** chamadas em memória (~microssegundos).
- **Atomicidade real (ACID):** se `NotificacoesService.enviarConfirmacao()` lançar erro, o banco desfaz automaticamente a gravação da consulta **e** devolve o horário para `disponivel = true`.
- **Debug em 1 passo:** um único breakpoint em `ConsultasController.agendar()` permite entrar em todos os módulos com `F11` (Step Into).

---

## 2. Nos Microsserviços (`microservices/`) — após cortar `notificacoes ✂️`

Agora o fluxo atravessa uma **fronteira de rede** entre dois processos e dois bancos distintos:

```text
POST http://localhost:3001/consultas   [clinica-core-service]
  → AuthGuard.canActivate()
  → ConsultasController.agendar()
    → ConsultasService.agendar()
      → PacientesService.buscarPorId()
      → ProfissionaisService.buscarPorId()
      → dataSource.transaction(manager => ...)          [TRANSAÇÃO LOCAL no clinica-core.sqlite]
          → AgendaService.reservarHorario(manager)
          → manager.save(Consulta { statusNotificacao: 'PENDENTE' })
      ── FIM DA TRANSAÇÃO LOCAL ──
      → NotificacoesHttpClient.enviarConfirmacao()      [CHAMADA DE REDE HTTP]
          │  Headers: X-Correlation-Id, X-Idempotency-Key
          │  Timeout: 2000ms | Retry: até 2 tentativas
          ▼
        POST http://localhost:3002/v1/notificacoes      [notificacoes-service]
          → NotificacoesController.enviar()
            → NotificacoesService.enviar()
              → verifica idempotencyKey no notificacoes.sqlite
              → salva Notificacao no notificacoes.sqlite
          │
          ▼ (retorno HTTP ou falha parcial)
      → Se sucesso: atualiza consulta.statusNotificacao = 'ENVIADA'
      → Se falha parcial / timeout:
          • Padrão: marca consulta.statusNotificacao = 'PENDENTE_REENVIO' (estado intermediário)
          • Ou se compensarEmCasoDeFalha=true: executa COMPENSAÇÃO (libera horário + cancela consulta)
```

### O que mudou na prática (Aula 12):
1. **A chamada de função virou chamada de rede** que pode falhar ou dar timeout.
2. **A transação única ACID deixou de existir** entre `consultas` e `notificacoes`.
3. **Apareceram preocupações distribuídas:** retry, timeout, idempotência, compensação/estado intermediário, contrato versionado (`/v1/`) e `X-Correlation-Id`.
