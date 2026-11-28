# Diagrama da Arquitetura — Agendamento em Clínica

## 1. Arquitetura Monolítica Modular (Fase 1 — MVP da Startup)

```text
┌─────────────────── clinica-agendamento (1 processo, 1 deploy) ────────────────────┐
│                                                                                   │
│  ┌───────────┐  ┌───────────────┐  ┌────────┐  ┌───────────┐  ┌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┐  │
│  │ pacientes │  │ profissionais │  │ agenda │  │ consultas │  ╎ notificacoes ✂️ ╎  │
│  └───────────┘  └───────────────┘  └────────┘  └───────────┘  └╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┘  │
│                                                                                   │
│               consultas chama os demais módulos por função direta                 │
│                shared/ (auth, logs com traceId) usado por todos                   │
└────────────────────────────────────────┬──────────────────────────────────────────┘
                                         │
                                ┌────────┴────────┐
                                │  clinica.sqlite │
                                │  (banco único)  │
                                └─────────────────┘
```

### Diagrama em Mermaid (para GitHub / Apresentação)

```mermaid
flowchart TD
    Cliente["Cliente / App da Clínica"] --> App

    subgraph App["clinica-agendamento (1 processo, 1 package.json, 1 Dockerfile)"]
        direction LR
        Consultas["consultas"]
        Pacientes["pacientes"]
        Profissionais["profissionais"]
        Agenda["agenda"]
        Notificacoes["notificacoes ✂️"]
        Shared["shared/ (AuthGuard, AppLoggerService)"]

        Consultas -->|"PacientesService.buscarPorId()"| Pacientes
        Consultas -->|"ProfissionaisService.buscarPorId()"| Profissionais
        Consultas -->|"AgendaService.reservarHorario()"| Agenda
        Consultas -.->|"NotificacoesService.enviarConfirmacao()"| Notificacoes
    end

    App --> DB[("clinica.sqlite (Banco Único)")]
```

---

## 2. Marcação de Corte (`✂️`) e Justificativa

- **Módulo escolhido para corte:** `notificacoes ✂️`
- **Justificativa:** `notificacoes` tem perfil de escala diferente do restante da clínica (disparos em massa de lembretes de consultas às 8h da manhã) e depende de provedores externos lentos ou instáveis (e-mail, SMS, WhatsApp). Extraí-lo permite escalar envios de forma independente e isolar falhas externas sem comprometer o agendamento das consultas.

---

## 3. Evolução para Microsserviços (Fase 2 — Aula 12)

Após extrair o módulo `notificacoes ✂️`, temos dois processos independentes, cada um com seu próprio banco de dados (regra **banco por serviço**):

```mermaid
flowchart LR
    Cliente["Cliente"] --> Core

    subgraph Core["clinica-core-service (:3001)"]
        Consultas["consultas"]
        Pacientes["pacientes"]
        Profissionais["profissionais"]
        Agenda["agenda"]
        HttpClient["NotificacoesHttpClient"]
        Consultas --> Pacientes
        Consultas --> Profissionais
        Consultas --> Agenda
        Consultas --> HttpClient
    end

    subgraph Notif["notificacoes-service (:3002) ✂️"]
        NotifAPI["POST /v1/notificacoes"]
        NotifSvc["NotificacoesService (idempotência)"]
        NotifAPI --> NotifSvc
    end

    HttpClient -->|"HTTP + X-Correlation-Id + X-Idempotency-Key (Timeout/Retry)"| NotifAPI

    Core --> CoreDB[("clinica-core.sqlite")]
    Notif --> NotifDB[("notificacoes.sqlite")]
```

---

## 4. Checklist das Regras Obrigatórias do Monolito Modular

- [x] **Comunicação apenas por services públicos:** `ConsultasService` chama `PacientesService`, `ProfissionaisService`, `AgendaService` e `NotificacoesService`. Nenhum módulo importa `Entity` ou `Repository` de outro módulo.
- [x] **Cada módulo é dono das suas tabelas:** Cada módulo registra somente sua própria entidade via `TypeOrmModule.forFeature([...])`.
- [x] **Código transversal em `shared/`:** `AuthGuard` e `AppLoggerService` centralizados em `src/shared/`.
- [x] **Um único deploy:** Um único `package.json`, um único `main.ts`, um único `Dockerfile` e uma única conexão com o banco em `src/database/database.module.ts`.
