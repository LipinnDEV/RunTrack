# Arquitetura do RunTrack

## Visão geral

```mermaid
flowchart LR
    UI["React + TypeScript<br/>(Vite, Tailwind, Recharts)"] -- "HTTP / JSON" --> API["Spring Boot 3.5<br/>controller → service → repository"]
    API -- "JPA / Hibernate" --> DB[("MySQL 8")]
    FLY["Flyway<br/>migrations V1..V3"] -. "versiona o schema" .-> DB
```

- **Front-end:** componentes reutilizáveis, comunicação com a API centralizada em `services/`, estado remoto em hooks (`useAsync`) e dados globais (usuário e preferências) em um contexto.
- **Back-end:** em camadas. Controllers só traduzem HTTP; as regras ficam em services; cálculos puros (pace, estatísticas, progresso de metas) ficam em classes sem acesso a banco, o que permite testá-las isoladamente.
- **Banco:** o schema é criado e versionado só pelo Flyway; o Hibernate apenas valida (`ddl-auto: validate`).

## Modelo de dados

```mermaid
erDiagram
    USERS ||--o{ LOCATIONS : possui
    USERS ||--o{ RUNS : registra
    USERS ||--o{ GOALS : define
    USERS ||--|| USER_PREFERENCES : configura
    LOCATIONS ||--o{ RUNS : "ocorre em"
    LOCATIONS |o--o{ USER_PREFERENCES : "local padrão"

    USERS { bigint id PK
            varchar name }
    LOCATIONS { bigint id PK
                bigint user_id FK
                varchar name "único por usuário" }
    RUNS { bigint id PK
           bigint user_id FK
           bigint location_id FK
           date run_date
           decimal distance_km "3 casas, > 0"
           int duration_seconds "> 0"
           varchar route_type
           varchar notes }
    GOALS { bigint id PK
            bigint user_id FK
            varchar goal_type "único por usuário"
            decimal target_value "> 0" }
    USER_PREFERENCES { bigint user_id PK
                       varchar week_starts_on
                       varchar run_days
                       bit show_habitual_days
                       bigint default_location_id FK }
```

| Migration | Conteúdo |
|---|---|
| `V1` | `users`, `locations`, `runs` e o usuário padrão com os locais iniciais |
| `V2` | `goals` |
| `V3` | `user_preferences`, com as referências iniciais da rotina (editáveis nas configurações) |

## Decisões técnicas

| Decisão | Motivo |
|---|---|
| Pace **nunca é gravado** | É derivado de distância e duração; gravar criaria risco de inconsistência. O cálculo usa `BigDecimal` e arredonda ao segundo (`PaceCalculator`). |
| Pace médio **ponderado** | Tempo total ÷ distância total. A média simples dos paces distorceria o resultado quando as distâncias diferem. |
| Distância em km (3 casas) e duração em segundos | Armazenamento consistente, sem ponto flutuante. |
| Validação de plausibilidade do pace (2:00 a 30:00 min/km) | Evita erros de digitação, como 5 km em 1 minuto. |
| `CurrentUserProvider` | Todas as consultas já são filtradas pelo usuário atual. Hoje devolve um usuário fixo; com autenticação, só esta peça muda. |
| Erros em `ProblemDetail` (RFC 9457) | Formato padronizado, com `fieldErrors` para validação de formulário. |
| Agregações em memória no dashboard | Para o volume de uso pessoal é simples e testável; com muito histórico, migrar para SQL. |
| Semana configurável (segunda ou domingo) | Afeta dashboard, metas, estatísticas e calendário de forma consistente. |
| Sem Lombok, sem React Query | Menos mágica e menos dependências, mais fácil de entender. |

## Estratégia de testes

- **Unitários (JUnit/Mockito):** `PaceCalculator`, `StatsCalculator`, `GoalCalculator`, validação de `RunRequest`, conversor de dias da semana e services (regras de negócio e isolamento por usuário).
- **Camada web (`@WebMvcTest`):** contrato HTTP, validação e formato de erro.
- **Integração (MySQL local, opcional):** Flyway, validação do Hibernate e consultas dinâmicas (busca, período, paginação). Só roda quando `RUNTRACK_TEST_DB_URL` aponta para um banco de testes; no CI, o GitHub Actions fornece um MySQL como serviço.
- **Front-end (Vitest):** formatação de pace/duração/datas, validação do formulário, filtros na URL, períodos e calendário.

## Evolução planejada

### Autenticação

1. Migration adicionando `email` e `password_hash` (BCrypt) a `users`.
2. Spring Security com JWT (access + refresh), CORS restrito e limite de tentativas de login.
3. Nova implementação de `CurrentUserProvider` lendo o `SecurityContext`, e provisionamento dos locais e das preferências padrão no cadastro.

### Integração com o Strava

Fora do escopo atual e **sem nenhum dado simulado**. O caminho previsto:

1. Migration adicionando `source` (`MANUAL`/`STRAVA`) e `external_id` a `runs`, com unicidade em `(user_id, source, external_id)` para importações idempotentes.
2. OAuth2 com a API oficial; tokens guardados criptografados.
3. Um serviço de importação que converte atividades do tipo corrida em `Run`, reaproveitando as mesmas validações e o mesmo cálculo de pace.
