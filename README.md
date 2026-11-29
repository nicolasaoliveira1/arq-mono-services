# Sistema de Agendamento em Clínica — Monolito Modular vs. Microsserviços

> **Disciplina:** Arquitetura de Software (ULBRA)  
> **Sistema sorteado:** Agendamento em Clínica (`pacientes`, `profissionais`, `agenda`, `consultas`, `notificacoes`)  
> **Fluxo principal:** Paciente agenda uma consulta  
> **Integrantes do grupo:** Abner Bergmüller, Lucas Roldão e Nicolas Oliveira

---

## Visão Geral do Repositório

Este projeto entrega **duas versões 100% executáveis** (NestJS + TypeScript + SQLite) do mesmo sistema de Agendamento em Clínica para provar, na prática, os benefícios do **Monolito Modular** para uma startup de 4 devs e o custo real da extração para **Microsserviços** (Aula 12):

```text
arq-mono-services/
├── monolith/                        # PARTE 1: Monolito Modular (1 processo, 1 banco, 1 deploy)
│   ├── src/
│   │   ├── modules/
│   │   │   ├── pacientes/
│   │   │   ├── profissionais/
│   │   │   ├── agenda/
│   │   │   ├── consultas/
│   │   │   └── notificacoes/        # ✂️ Módulo marcado para corte
│   │   ├── shared/                  # AuthGuard + AppLoggerService
│   │   ├── database/                # 1 conexão, 1 banco (clinica.sqlite) + Seed automático
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── package.json                 # Um só package.json
│   └── Dockerfile                   # Um só deploy
│
├── microservices/                   # PARTE 2: Extração do módulo ✂️ (Aula 12 — Microsserviços)
│   ├── clinica-core-service/        # Porta 3001 + clinica-core.sqlite + NotificacoesHttpClient
│   ├── notificacoes-service/        # Porta 3002 + notificacoes.sqlite + API /v1/notificacoes
│   └── docker-compose.yml           # Orquestração dos 2 serviços independentes
│
└── docs/
    ├── arquitetura-monolito.md                  # Diagramas (ASCII + Mermaid) + Corte ✂️ + Justificativa
    ├── caminho-requisicao.md                    # Fluxo completo (Monolito vs Microsserviços)
    ├── comparativo-monolito-vs-microsservicos.md # Comparativo nos 4 eixos da Aula 12
    └── roteiro-apresentacao.md                  # Roteiro cronometrado de 5 minutos
```

---

## 1. Como Rodar e Provar o Monolito Modular (`monolith/`)

### Subir o sistema inteiro com 1 único comando (Vantagem #2: Execução simples)
```bash
cd monolith
npm install
npm run start
```
Na primeira execução, o `SeedService` cria automaticamente:
- **Paciente #1:** Maria Silva (`maria.silva@email.com`)
- **Profissional #1:** Dr. Carlos Mendes (Cardiologia)
- **Horários na Agenda:** `#1` (`09:00`), `#2` (`10:00`), `#3` (`14:00`)

### Teste 1 — Agendamento com sucesso (chamadas de função + log com `traceId` único)
```powershell
Invoke-RestMethod -Method POST -Uri http://localhost:3000/consultas `
  -ContentType "application/json" `
  -Body '{"pacienteId":1,"profissionalId":1,"horarioId":1}'
```

### Teste 2 — Provar Transação Única ACID (Rollback automático entre módulos!)
Passando `"simularErroNotificacao": true`, o módulo `notificacoes` lança um erro **depois** da agenda reservar o horário `#2` e da consulta ser salva. O TypeORM desfaz tudo automaticamente:
```powershell
Invoke-RestMethod -Method POST -Uri http://localhost:3000/consultas `
  -ContentType "application/json" `
  -Body '{"pacienteId":1,"profissionalId":1,"horarioId":2,"simularErroNotificacao":true}'
```
Verifique que o horário `#2` continuou com `"disponivel": true` e nenhuma consulta foi gravada:
```powershell
Invoke-RestMethod -Uri http://localhost:3000/agenda
```

---

## 2. Como Rodar e Comparar os Microsserviços (`microservices/`)

Agora precisamos subir **dois processos independentes**, cada um com seu próprio banco (`clinica-core.sqlite` e `notificacoes.sqlite`):

**Terminal 1 — Microsserviço de Notificações (`✂️`, porta 3002):**
```bash
cd microservices/notificacoes-service
npm install
npm run start
```

**Terminal 2 — Serviço Core da Clínica (porta 3001):**
```bash
cd microservices/clinica-core-service
npm install
npm run start
```

### Teste A — Fluxo normal entre serviços (HTTP + `X-Correlation-Id` + `X-Idempotency-Key`)
```powershell
Invoke-RestMethod -Method POST -Uri http://localhost:3001/consultas `
  -ContentType "application/json" `
  -Body '{"pacienteId":1,"profissionalId":1,"horarioId":1}'
```
Observe nos dois terminais o mesmo `[correlation=...]` rastreando a requisição entre processos diferentes.

### Teste B — Falha Parcial com Estado Intermediário (sem transação global!)
Simule falha no `notificacoes-service` (ou desligue o Terminal 1):
```powershell
Invoke-RestMethod -Method POST -Uri http://localhost:3001/consultas `
  -ContentType "application/json" `
  -Body '{"pacienteId":1,"profissionalId":1,"horarioId":2,"simularErroNotificacao":true}'
```
Diferente do monolito, **não há rollback global**: o `NotificacoesHttpClient` tenta 2 vezes com retry e grava a consulta com `statusNotificacao: "PENDENTE_REENVIO"` (consistência eventual).

### Teste C — Falha Parcial com Compensação Explícita
Passando `"compensarEmCasoDeFalha": true`, o serviço executa uma **ação de compensação** manual para cancelar a consulta e liberar o horário `#3` novamente:
```powershell
Invoke-RestMethod -Method POST -Uri http://localhost:3001/consultas `
  -ContentType "application/json" `
  -Body '{"pacienteId":1,"profissionalId":1,"horarioId":3,"simularErroNotificacao":true,"compensarEmCasoDeFalha":true}'
```

---

## Documentação Completa da Entrega

- [Resumo do Projeto (Leia Antes do Roteiro)](docs/resumo-projeto.md)
- [Roteiro de Apresentação (Dividido para 3 Pessoas)](docs/roteiro-apresentacao.md)
- [Diagrama da Arquitetura e Marcação `✂️`](docs/arquitetura-monolito.md)
- [Caminho da Requisição (Monolito vs. Microsserviços)](docs/caminho-requisicao.md)
- [Comparativo Monolito vs. Microsserviços (4 Eixos da Aula 12)](docs/comparativo-monolito-vs-microsservicos.md)
