# RunTrack

Plataforma web pessoal para **registrar, organizar e acompanhar corridas**: histórico, pace calculado automaticamente, estatísticas por período, calendário, metas e um dashboard com gráficos, tudo calculado a partir dos dados reais cadastrados.

![Java 21](https://img.shields.io/badge/Java-21-orange) ![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5-6DB33F) ![MySQL](https://img.shields.io/badge/MySQL-8-4479A1) ![React](https://img.shields.io/badge/React-19-61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6) ![Tailwind](https://img.shields.io/badge/Tailwind-4-38BDF8)

| Dashboard | Histórico |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.jpg) | ![Histórico de corridas](docs/screenshots/corridas.jpg) |

## Funcionalidades

- **Dashboard:** distância total, corridas, pace médio, tempo total, distância da semana, mês atual, últimas corridas e gráficos (distância por semana e por mês, evolução do pace, corridas por mês).
- **Registro de corridas:** data, local, distância, duração, tipo de percurso e observações, com **pace calculado automaticamente** (prévia ao digitar e valor oficial calculado no servidor).
- **Histórico:** busca, filtros por período e local, ordenação por data, paginação, detalhes, edição e exclusão com confirmação. Os filtros ficam na URL e podem ser compartilhados.
- **Estatísticas:** por semana, mês, ano ou período personalizado (distância total e média, pace médio, maior distância, quantidade e tempo total).
- **Calendário:** dias com corrida, distância do dia, navegação entre meses e atalho para registrar uma corrida em um dia específico. Os dias habituais aparecem apenas como referência.
- **Metas:** distância e corridas por semana ou por mês, com progresso. São opcionais e sem comparações negativas.
- **Configurações:** nome, primeiro dia da semana, dias habituais, local padrão e gerenciamento dos locais.
- **Interface** escura, responsiva (computador e celular), com estados de carregamento, vazios e de erro.

## Stack

| Camada | Tecnologias |
|---|---|
| Back-end | Java 21, Spring Boot 3.5 (Web, Data JPA, Validation), Maven |
| Banco | MySQL 8 (local), Hibernate/JPA, Flyway |
| Front-end | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Recharts, Lucide |
| Testes | JUnit 5, Mockito, Vitest |

A arquitetura, o modelo de dados e as decisões técnicas estão em [docs/arquitetura.md](docs/arquitetura.md).

## Como rodar

Pré-requisitos: JDK 21, Maven, Node 20.19+ (ou 22.12+) e **MySQL 8.0.16 ou superior instalado na sua máquina** (no Windows, o MySQL Installer; no macOS, o Homebrew; no Linux, o pacote da distribuição). Não é necessário Docker.

```bash
# 1. variáveis de ambiente (o .env não vai para o Git)
cp .env.example .env          # no Windows: copy .env.example .env
#    ajuste DB_USERNAME e DB_PASSWORD para o usuário do seu MySQL local (ex.: root)

# 2. com o MySQL em execução, o banco "runtrack" é criado na primeira execução da API
#    (o usuário precisa de permissão para criar bancos, como o root).
#    Para usar um usuário dedicado, rode antes o database/setup.sql no MySQL Workbench.

# 3. API em http://127.0.0.1:8080 (as migrations do Flyway criam as tabelas)
cd backend
mvn spring-boot:run

# 4. front-end em http://localhost:5173 (em outro terminal)
cd frontend
npm install
npm run dev
```

O backend lê o `.env` da raiz (`spring.config.import`) quando executado a partir da pasta `backend/`; variáveis de ambiente do sistema têm prioridade. Em desenvolvimento o Vite encaminha `/api` para o backend, então não há CORS a configurar. Para acessar pelo celular na mesma rede, abra `http://<ip-do-computador>:5173`.

> **Segurança:** a API ainda não tem autenticação e, por padrão, só escuta em `127.0.0.1`. Não a exponha na internet antes de implementar o login (veja o roadmap).

### Testes e build

```bash
cd backend && mvn test           # unitários e camada web; o teste de integração com MySQL é opcional (abaixo)
cd frontend && npm test          # Vitest
cd frontend && npm run build     # checa os tipos (tsc) e gera o bundle
```

**Teste de integração com MySQL (opcional).** Valida o Flyway, o mapeamento do Hibernate e as consultas de busca contra o seu MySQL local. Ele só roda se `RUNTRACK_TEST_DB_URL` estiver definida; use um banco separado (`runtrack_test`), nunca o de uso diário:

```bash
# Linux/macOS
export RUNTRACK_TEST_DB_URL="jdbc:mysql://localhost:3306/runtrack_test?createDatabaseIfNotExist=true"
export RUNTRACK_TEST_DB_USERNAME=root
export RUNTRACK_TEST_DB_PASSWORD=sua-senha
mvn test

# Windows (PowerShell)
$env:RUNTRACK_TEST_DB_URL="jdbc:mysql://localhost:3306/runtrack_test?createDatabaseIfNotExist=true"
$env:RUNTRACK_TEST_DB_USERNAME="root"
$env:RUNTRACK_TEST_DB_PASSWORD="sua-senha"
mvn test
```

## API

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/runs` | Lista paginada. Filtros: `search`, `locationId`, `from`, `to`; `direction=asc\|desc`, `page`, `size` |
| POST | `/api/runs` | Cria corrida (201 + `Location`) |
| GET / PUT / DELETE | `/api/runs/{id}` | Detalhe, atualização e exclusão |
| GET | `/api/dashboard` | Resumo, últimas corridas, séries semanal e mensal e evolução do pace |
| GET | `/api/stats?from=&to=` | Estatísticas do período (datas `AAAA-MM-DD`) |
| GET | `/api/calendar?year=&month=` | Corridas de um mês |
| GET | `/api/goals` | Metas com o progresso do período atual |
| PUT / DELETE | `/api/goals/{type}` | Define ou remove a meta (`WEEKLY_DISTANCE_KM`, `WEEKLY_RUNS`, `MONTHLY_DISTANCE_KM`, `MONTHLY_RUNS`) |
| GET / POST | `/api/locations` | Lista e cria locais |
| PUT / DELETE | `/api/locations/{id}` | Renomeia e remove (recusa se houver corridas ou se for o último local) |
| GET / PUT | `/api/preferences` | Primeiro dia da semana, dias habituais, calendário e local padrão |
| GET / PUT | `/api/users/me` | Usuário atual e edição do nome |

Erros seguem o formato ProblemDetail (RFC 9457); erros de validação trazem `fieldErrors: [{ field, message }]`.

## Regras de negócio

- Data, distância e duração são obrigatórias; distância > 0 (máx. 500 km); duração > 0 (máx. 48 h); a data não pode estar no futuro.
- **Pace** = duração em segundos ÷ distância em km, com `BigDecimal` e arredondamento ao segundo. É sempre derivado e nunca gravado.
- O **pace médio** de um período é ponderado (tempo total ÷ distância total), não a média simples dos paces.
- Um pace fora de 2:00 a 30:00 min/km é recusado, para barrar erros de digitação.
- Metas de corridas aceitam apenas números inteiros; existe no máximo uma meta de cada tipo.
- Um local com corridas registradas não pode ser removido, e o último local não pode ser removido.
- Toda consulta é filtrada pelo usuário atual (`CurrentUserProvider`), preparando o terreno para a autenticação.

## Estrutura

```
backend/    Spring Boot (controller, service, repository, entity, dto, config, exception, validation, util)
frontend/   React + TypeScript (components, layouts, pages, hooks, services, context, types, utils)
docs/       arquitetura e capturas de tela
database/   script opcional para criar um usuário dedicado no MySQL local
```

## Roadmap

- [ ] Autenticação com Spring Security e JWT (BCrypt, refresh token, CORS restrito)
- [ ] Integração com a API oficial do Strava (importação e sincronização, sem dados simulados)
- [ ] Exportação das corridas (CSV)
- [ ] Migração para o Spring Boot 4.x

## Autor

Felipe Da Silva Mousinho: [github.com/LipinnDEV](https://github.com/LipinnDEV)

## Licença

Escolha uma licença antes de publicar (por exemplo, MIT) e adicione o arquivo `LICENSE` na raiz.
