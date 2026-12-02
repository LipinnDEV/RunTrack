CREATE TABLE users (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    name       VARCHAR(100) NOT NULL,
    created_at DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE locations (
    id      BIGINT      NOT NULL AUTO_INCREMENT,
    user_id BIGINT      NOT NULL,
    name    VARCHAR(80) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_locations_user_name UNIQUE (user_id, name),
    CONSTRAINT fk_locations_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE runs (
    id               BIGINT        NOT NULL AUTO_INCREMENT,
    user_id          BIGINT        NOT NULL,
    location_id      BIGINT        NOT NULL,
    run_date         DATE          NOT NULL,
    distance_km      DECIMAL(6, 3) NOT NULL,
    duration_seconds INT           NOT NULL,
    route_type       VARCHAR(20)   NOT NULL,
    notes            VARCHAR(1000) NULL,
    created_at       DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at       DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_runs_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_runs_location FOREIGN KEY (location_id) REFERENCES locations (id),
    CONSTRAINT ck_runs_distance CHECK (distance_km > 0),
    CONSTRAINT ck_runs_duration CHECK (duration_seconds > 0),
    INDEX idx_runs_user_date (user_id, run_date),
    INDEX idx_runs_location (location_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- Usuario padrao do modo single-user (id fixo = runtrack.default-user-id).
-- Sera substituido por usuarios reais quando a autenticacao for implementada.
INSERT INTO users (id, name) VALUES (1, 'Corredor');

INSERT INTO locations (user_id, name) VALUES
    (1, 'Parque Ramiro Ruediger'),
    (1, 'Rua'),
    (1, 'Outro local');
