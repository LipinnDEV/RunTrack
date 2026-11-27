# RunTrack

Plataforma pessoal para registrar, organizar e acompanhar corridas. Projeto full-stack em andamento, desenvolvido por etapas.

## Status

| Etapa | Conteúdo | Situação |
|---|---|---|
| 1 | Estrutura, banco (MySQL + Flyway), React, identidade visual | ✅ entregue |
| 2 | Cadastro, listagem, edição, exclusão e pace automático | ✅ entregue (aguardando validação local) |
| 3 | Dashboard (cards e gráficos) | ✅ entregue (aguardando validação local) |
| 4 | Calendário, metas, estatísticas com filtros, perfil e configurações | ⏳ próxima |
| 5 | Testes ampliados, polimento, documentação final | ⏳ |

Fora do escopo da primeira versão: autenticação (a estrutura já isola os dados por usuário) e integração com o Strava.

## Stack

- **Back-end:** Java 21, Spring Boot 3.5.16 (Web, Data JPA, Validation), Maven, MySQL 8.4, Flyway
- **Front-end:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Recharts

## Como rodar

Pré-requisitos: JDK 21, Maven, Node 20.19+ (ou 22.12+) e MySQL 8 (via Docker ou local).

```bash
# 1. variáveis de ambiente (use senhas suas; o .env nunca vai para o Git)
cp .env.example .env

# 2. banco de dados (opção A: Docker)
docker compose up -d

#    opção B: MySQL local -> crie o banco e ajuste DB_URL / DB_USERNAME / DB_PASSWORD no .env
#    CREATE DATABASE runtrack CHARACTER SET utf8mb4;

# 3. API em http://127.0.0.1:8080 (as migrations do Flyway rodam sozinhas)
cd backend
mvn spring-boot:run

# 4. front-end em http://localhost:5173 (em outro terminal)
cd frontend
npm install
npm run dev
```

O backend lê o `.env` da raiz (`spring.config.import`). Variáveis de ambiente do sistema têm prioridade sobre o arquivo.

### Testes e build

```bash
cd backend && mvn test
cd frontend && npm run build     # checa os tipos (tsc) e gera o bundle
```

## API (Etapas 2 e 3)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/runs` | Lista paginada. Filtros: `search`, `locationId`, `from`, `to`; `direction=asc\|desc`, `page`, `size` |
| POST | `/api/runs` | Cria corrida (201 + `Location`) |
| GET | `/api/runs/{id}` | Detalhe |
| PUT | `/api/runs/{id}` | Atualiza |
| DELETE | `/api/runs/{id}` | Exclui (204) |
| GET | `/api/locations` | Locais do usuário |
| GET | `/api/users/me` | Usuário atual |
| GET | `/api/dashboard` | Resumo geral, última corrida, séries semanal (12 semanas) e mensal (12 meses) e pace das últimas 20 corridas |

Erros seguem o formato ProblemDetail (RFC 9457); erros de validação trazem `fieldErrors: [{ field, message }]`.

## Regras de negócio

- Data, distância e duração são obrigatórias; distância > 0 (máx. 500 km); duração > 0 (máx. 48 h); data não pode estar no futuro.
- **Pace** = duração em segundos ÷ distância em km, calculado com `BigDecimal` e arredondado ao segundo (`PaceCalculator`). Armazenam-se distância (km, 3 casas) e duração (segundos); o pace é sempre derivado, nunca gravado.
- Verificação de plausibilidade: pace fora de 2:00–30:00 min/km é recusado (evita erros de digitação como 5 km em 1 minuto).
- **Estatísticas:** o pace médio é ponderado (tempo total ÷ distância total), não a média simples dos paces. As agregações ficam em `StatsCalculator`, uma classe pura sem acesso a banco, reaproveitável pela página de estatísticas. Semanas começam na segunda-feira e períodos sem corrida aparecem zerados nos gráficos.
- Toda consulta é filtrada pelo usuário atual (`CurrentUserProvider`), para que a autenticação futura só precise trocar essa peça.

## Estrutura

```
backend/   Spring Boot (controller, service, repository, entity, dto, config, exception, validation, util)
frontend/  React + TS (components, layouts, pages, hooks, services, types, utils)
docker-compose.yml   MySQL para desenvolvimento
```
