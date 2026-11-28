# Comparativo Prático: Monolito Modular vs. Microsserviços

Este comparativo conecta diretamente o **Trabalho Prático de Arquitetura Monolítica** com os conceitos da **Aula 12 — Microsserviços**.

## 1. As 3 Vantagens do Monolito vs. O Custo dos Microsserviços

| Aspecto | Monolito Modular (`monolith/`) | Microsserviços (`microservices/`) |
| :--- | :--- | :--- |
| **Transação** | **Transação única ACID** (`dataSource.transaction`) unindo `agenda`, `consultas` e `notificacoes`. Se falhar, rollback automático em tudo. | **Sem transação global.** `clinica-core.sqlite` e `notificacoes.sqlite` são bancos separados. Falhas exigem **estado intermediário** (`PENDENTE_REENVIO`) ou **compensação explícita**. |
| **Execução / Deploy** | **1 comando** (`npm run start`), 1 `package.json`, 1 `Dockerfile`, 1 banco. | **2 processos**, 2 `package.json`, 2 `Dockerfile`, 2 bancos e `docker-compose.yml` para orquestrar rede e variáveis de ambiente. |
| **Debug / Observabilidade** | **1 breakpoint** em `ConsultasController.agendar()` rastreia tudo no mesmo processo com o mesmo `traceId`. | **Observabilidade obrigatória:** logs em processos diferentes exigem propagação de `X-Correlation-Id` entre chamadas HTTP. |
| **Comunicação** | Chamada de função em memória (rápida e confiável). | Chamada HTTP (`/v1/notificacoes`) sujeita a **falha parcial**, exigindo **timeout, retry, idempotência** e **contrato versionado**. |
| **Dados** | Banco único (`clinica.sqlite`), cada módulo dono das suas tabelas. | **Banco por serviço** (`clinica-core.sqlite` e `notificacoes.sqlite`). Ninguém lê a tabela do vizinho. |

---

## 2. Trade-offs nos 4 Eixos (Aula 12)

| Eixo | Monolito Modular | Microsserviços |
| :--- | :--- | :--- |
| **Performance** | Chamadas em memória (zero latência de rede entre módulos). Escala apenas o sistema inteiro junto. | **A favor:** escala seletiva (replica só `notificacoes-service` nos picos de envio). **Contra:** cada salto de rede adiciona latência. |
| **Flexibilidade** | Deploy único sincronizado; toda a equipe trabalha na mesma stack. | **Muito a favor:** deploy, stack e ritmo independentes por time. |
| **Complexidade** | Baixa — sem falha parcial, sem consistência eventual, sem versionamento de API interna. | **Muito contra:** falha parcial, consistência eventual, observabilidade distribuída e contrato versionado cobrados desde o dia 1. |
| **Custo** | Baixo — 1 servidor, 1 banco, 1 pipeline de CI/CD. | **Contra:** mais infraestrutura, mais pipelines e necessidade de maturidade operacional. |

---

## 3. Por que o Monolito Modular é a Escolha Certa para a Nossa Startup?

Segundo os **3 sinais de que ainda é cedo para microsserviços** (Aula 12):

1. **Time pequeno (4 devs):** Com apenas um time, autonomia de deploy entre equipes não resolve nenhum conflito — só adiciona infraestrutura para os 4 devs operarem.
2. **Domínio pouco conhecido / prazo de 1 mês:** Fronteiras de microsserviços são caríssimas de mover. No monolito modular, refatorar fronteiras custa apenas mover funções/classes.
3. **Sem problema de escala no dia 1:** Ainda não há saturação diferenciada que justifique pagar o custo distribuído imediatamente.

> **Conclusão para a diretoria:** Começamos com o **Monolito Modular** bem estruturado (com fronteiras claras por services públicos) para lançar em 1 mês com custo mínimo. Quando o volume de disparos de lembretes crescer e saturar, o módulo `notificacoes ✂️` já está pronto para ser extraído — exatamente como demonstramos na pasta `microservices/`.
