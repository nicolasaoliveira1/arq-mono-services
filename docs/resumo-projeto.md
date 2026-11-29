# Resumo do Projeto — Leia Antes do Roteiro

Este documento explica **em 2 minutos** o que é o projeto para que todo o grupo entenda o sistema antes da apresentação.

## 1. Qual é o problema?
Somos uma startup com **4 desenvolvedores**, pouco orçamento e **1 mês** para colocar no ar um **Sistema de Agendamento em Clínica**.  
Nosso objetivo é **convencer a diretoria** de que começar com um **Monolito Modular** é a decisão certa hoje — e já mostrar na prática o que acontece quando extraímos um módulo para **Microsserviço** (Aula 12).

## 2. Como o sistema está dividido?
O sistema tem **5 módulos de negócio**:
- **`pacientes`** — cadastro e consulta de pacientes.
- **`profissionais`** — cadastro e consulta de médicos.
- **`agenda`** — horários disponíveis/ocupados de cada médico.
- **`consultas`** — orquestra o agendamento (**fluxo principal: paciente agenda uma consulta**).
- **`notificacoes` ✂️** — envia confirmação da consulta (e-mail/WhatsApp). **É o módulo escolhido para virar microsserviço no futuro.**

Além disso:
- **`shared/`** — código compartilhado por todos os módulos (autenticação e logs).
- **`database/`** — configuração do banco SQLite + dados iniciais automáticos (`SeedService`).

## 3. O que existe no repositório?
Temos **duas versões funcionando** em NestJS + TypeScript + SQLite para comparar:

1. **`monolith/` (Monolito Modular — porta 3000)**
   - **1 processo, 1 `package.json`, 1 `main.ts`, 1 `Dockerfile`, 1 banco (`clinica.sqlite`).**
   - Os módulos conversam por **chamada de função direta** (sem HTTP interno) e **somente pelos services públicos** (ninguém acessa tabela de outro módulo).
   - **Transação única ACID:** reservar horário + salvar consulta + enviar notificação acontecem juntos. Se algo falhar, o banco desfaz tudo automaticamente.

2. **`microservices/` (Microsserviços — Aula 12)**
   - Extraímos o módulo **`notificacoes ✂️`** para um serviço separado:
     - **`clinica-core-service` (porta 3001)** + banco próprio (`clinica-core.sqlite`).
     - **`notificacoes-service` (porta 3002)** + banco próprio (`notificacoes.sqlite`).
   - A chamada de função virou **chamada de rede HTTP** (`POST /v1/notificacoes`).
   - **O que mudou (o custo da rede):** perdemos a transação única ACID e precisamos lidar com **timeout, retry, idempotência (`X-Idempotency-Key`), rastreamento distribuído (`X-Correlation-Id`), estado intermediário (`PENDENTE_REENVIO`) e compensação manual**.

## 4. Mensagem central da apresentação
> **Monolito Modular primeiro, Microsserviços só quando doer.**  
> Para 4 devs lançando em 1 mês, microsserviço traz custo de rede e infraestrutura cedo demais. O monolito modular entrega rápido hoje e, por ter fronteiras limpas, permite extrair `notificacoes ✂️` no futuro sem reescrever o sistema.
