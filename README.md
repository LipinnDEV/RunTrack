<div align="center">

# RunTrack

**Registre, organize e acompanhe suas corridas.**

Histórico, pace calculado automaticamente, estatísticas por período, calendário, metas e um dashboard com gráficos, tudo a partir dos dados reais cadastrados.

![Java 21](https://img.shields.io/badge/Java-21-orange) ![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5-6DB33F) ![MySQL](https://img.shields.io/badge/MySQL-8-4479A1) ![React](https://img.shields.io/badge/React-19-61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6) ![Tailwind](https://img.shields.io/badge/Tailwind-4-38BDF8)

[Funcionalidades](#funcionalidades) · [Arquitetura](#arquitetura) · [Como rodar](#como-rodar) · [API](#api) · [Regras de negócio](#regras-de-negócio) · [Roadmap](#roadmap)

</div>

| Dashboard | Histórico |
|:---:|:---:|
| ![Dashboard do RunTrack](docs/screenshots/dashboard.jpg) | ![Histórico de corridas do RunTrack](docs/screenshots/corridas.jpg) |

## Funcionalidades

- **Dashboard:** distância total, corridas, pace médio, tempo total, distância da semana, mês atual, últimas corridas e gráficos (distância por semana e por mês, evolução do pace e corridas por mês).
- **Registro de corridas:** data, local, distância, duração, tipo de percurso e observações. O **pace é calculado automaticamente**: uma prévia ao digitar e o valor oficial no servidor.
- **Histórico:** busca, filtros por período e local, ordenação por data, paginação, detalhes, edição e exclusão com confirmação. Os filtros ficam na URL e podem ser compartilhados.
- **Estatísticas:** por semana, mês, ano ou período personalizado (distância total e média, pace médio, maior distância, quantidade e tempo total).
- **Calendário:** dias com corrida, distância do dia, navegação entre meses e atalho para registrar uma corrida em um dia específico. Os dias habituais aparecem só como referência.
- **Metas:** distância e corridas por semana ou por mês, com progresso. São opcionais e sem comparações negativas.
- **Configurações:** nome, primeiro dia da semana, dias habituais, local padrão e gerenciamento dos locais.
- **Interface** escura e responsiva (computador e celular), com estados de carregamento, vazios e de erro.

## Destaques técnicos

- **Pace derivado, nunca gravado.** Calculado no servidor com `BigDecimal`, com prévia no formulário e o valor oficial vindo da API.
- **Pace médio ponderado** por período (tempo total ÷ distância total), em vez da média simples dos paces.
- **Banco versionado** com migrations do Flyway: o esquema é criado de forma reproduzível em qualquer máquina.
- **Erros padronizados** no formato `ProblemDetail` (RFC 9457), com os erros de validação listados por campo.
- **Dados isolados por usuário** desde já (`CurrentUserProvider`), preparando o terreno para o login.
- **Testes** unitários e de camada web no back-end (JUnit 5, Mockito), integração opcional contra um MySQL real e Vitest no front-end.

## Stack

| Camada | Tecnologias |
|---|---|
| Back-end | Java 21, Spring Boot 3.5 (Web, Data JPA, Validation), Maven |
| Banco | MySQL 8 (local), Hibernate/JPA, Flyway |
| Front-end | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Recharts, Lucide |
| Testes | JUnit 5, Mockito, Vitest |

## Arquitetura

```mermaid
flowchart LR
    UI["Front-end<br/>React + TypeScript + Vite"] -- "HTTP /api<br/>(proxy do Vite em desenvolvimento)" --> API["API REST<br/>Spring Boot<br/>controller → service → repository"]
    API -- "JPA / Hibernate" --> DB[("MySQL 8<br/>migrations Flyway")]
```

Os detalhes da arquitetura, o modelo de dados e as decisões técnicas estão em [docs/arquitetura.md](docs/arquitetura.md).

## Como rodar

### Pré-requisitos

- JDK 21 (`java -version`)
- Maven (`mvn -v`)
- Node 20.19+ ou 22.12+ (`node -v`)
- MySQL 8.0.16 ou superior, instalado na sua máquina e em execução (`mysql --version`). No Windows, use o MySQL Installer; no macOS, o Homebrew; no Linux, o pacote da distribuição.

Não é necessário Docker.

### Passo a passo

1. **Clone o repositório**

   ```bash
   git clone https://github.com/LipinnDEV/runtrack.git
   cd runtrack
   ```

2. **Configure as variáveis de ambiente** (o `.env` não vai para o Git)

   ```bash
   cp .env.example .env          # no Windows: copy .env.example .env
   ```

   Ajuste `DB_USERNAME` e `DB_PASSWORD` para o usuário do seu MySQL local (por exemplo, `root`).

3. **Prepare o banco**

   Com o MySQL em execução, o banco `runtrack` é criado na primeira execução da API, desde que o usuário tenha permissão para criar bancos (como o `root`). Para usar um usuário dedicado, rode antes o `database/setup.sql` no MySQL Workbench.

4. **Inicie a API** em `http://127.0.0.1:8080` (as migrations do Flyway criam as tabelas)

   ```bash
   cd backend
   mvn spring-boot:run
   ```

5. **Inicie o front-end** em `http://localhost:5173`, em outro terminal e a partir da raiz do projeto

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

> [!NOTE]
> - O back-end lê o `.env` da raiz (`spring.config.import`) quando executado a partir da pasta `backend/`; variáveis de ambiente do sistema têm prioridade.
> - Em desenvolvimento, o Vite encaminha `/api` para o back-end, então não há CORS a configurar.
> - Para acessar pelo celular na mesma rede, abra `http://<ip-do-computador>:5173`.

> [!WARNING]
> A API ainda não tem autenticação e, por padrão, só escuta em `127.0.0.1`. Não a exponha na internet antes de implementar o login (veja o [roadmap](#roadmap)).

### Testes e build

**Back-end** (a partir da raiz do projeto)

```bash
cd backend
mvn test        # unitários e camada web; o teste de integração com MySQL é opcional (veja abaixo)
```

**Front-end** (a partir da raiz do projeto)

```bash
cd frontend
npm test            # Vitest
npm run build       # checa os tipos (tsc) e gera o bundle
```

<details>
<summary><strong>Teste de integração com MySQL (opcional)</strong></summary>

Valida o Flyway, o mapeamento do Hibernate e as consultas de busca contra o seu MySQL local. Ele só roda se `RUNTRACK_TEST_DB_URL` estiver definida. Use um banco separado (`runtrack_test`), nunca o de uso diário. Com as variáveis definidas, rode `mvn test` na pasta `backend/`.

```bash
# Linux/macOS
export RUNTRACK_TEST_DB_URL="jdbc:mysql://localhost:3306/runtrack_test?createDatabaseIfNotExist=true"
export RUNTRACK_TEST_DB_USERNAME=root
export RUNTRACK_TEST_DB_PASSWORD=sua-senha
mvn test
```

```powershell
# Windows (PowerShell)
$env:RUNTRACK_TEST_DB_URL="jdbc:mysql://localhost:3306/runtrack_test?createDatabaseIfNotExist=true"
$env:RUNTRACK_TEST_DB_USERNAME="root"
$env:RUNTRACK_TEST_DB_PASSWORD="sua-senha"
mvn test
```

</details>

### Solução de problemas

- **`Access denied for user`:** confira `DB_USERNAME` e `DB_PASSWORD` no `.env`.
- **A API não encontra o `.env`:** execute `mvn spring-boot:run` de dentro da pasta `backend/`, ou defina as variáveis de ambiente no sistema.
- **O banco `runtrack` não é criado:** o usuário configurado precisa de permissão para criar bancos. Use o `root` ou rode antes o `database/setup.sql`.
- **Erro de versão do Node ao iniciar o Vite:** use Node 20.19+ ou 22.12+.

## API

Base: `http://127.0.0.1:8080`. Os erros seguem o formato ProblemDetail (RFC 9457); os de validação trazem `fieldErrors: [{ field, message }]`.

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

## Regras de negócio

**Validação das corridas**

- Data, distância e duração são obrigatórias; distância > 0 (máx. 500 km); duração > 0 (máx. 48 h); a data não pode estar no futuro.
- Um pace fora de 2:00 a 30:00 min/km é recusado, para barrar erros de digitação.

**Cálculo do pace**

- **Pace** = duração em segundos ÷ distância em km, com `BigDecimal` e arredondamento ao segundo. É sempre derivado e nunca gravado.
- O **pace médio** de um período é ponderado (tempo total ÷ distância total), não a média simples dos paces.

**Metas e locais**

- Metas de corridas aceitam apenas números inteiros; existe no máximo uma meta de cada tipo.
- Um local com corridas registradas não pode ser removido, e o último local não pode ser removido.

**Isolamento por usuário**

- Toda consulta é filtrada pelo usuário atual (`CurrentUserProvider`), preparando o terreno para a autenticação.

## Estrutura do projeto

```
runtrack/
├── backend/        Spring Boot (controller, service, repository, entity, dto, config, exception, validation, util)
├── frontend/       React + TypeScript (components, layouts, pages, hooks, services, context, types, utils)
├── docs/           arquitetura e capturas de tela
├── database/       script opcional para criar um usuário dedicado no MySQL local
└── .env.example    modelo das variáveis de ambiente
```

## Roadmap

- [x] Registro, histórico, dashboard, estatísticas, calendário, metas e configurações
- [ ] Autenticação com Spring Security e JWT (BCrypt, refresh token, CORS restrito)
- [ ] Integração com a API oficial do Strava (importação e sincronização, sem dados simulados)
- [ ] Exportação das corridas (CSV)
- [ ] Migração para o Spring Boot 4.x

## Autor

**Felipe Da Silva Mousinho** · [github.com/LipinnDEV](https://github.com/LipinnDEV)
