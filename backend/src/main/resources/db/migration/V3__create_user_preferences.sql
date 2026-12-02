CREATE TABLE user_preferences (
    user_id             BIGINT      NOT NULL,
    week_starts_on      VARCHAR(10) NOT NULL DEFAULT 'MONDAY',
    run_days            VARCHAR(80) NOT NULL DEFAULT '',
    show_habitual_days  BIT(1)      NOT NULL DEFAULT b'1',
    default_location_id BIGINT      NULL,
    PRIMARY KEY (user_id),
    CONSTRAINT fk_preferences_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_preferences_location FOREIGN KEY (default_location_id) REFERENCES locations (id) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- Referencias iniciais da rotina (segunda, quarta e sexta, no Parque Ramiro Ruediger); tudo editavel nas configuracoes.
INSERT INTO user_preferences (user_id, week_starts_on, run_days, show_habitual_days, default_location_id)
SELECT 1, 'MONDAY', 'MONDAY,WEDNESDAY,FRIDAY', b'1',
       (SELECT id FROM locations WHERE user_id = 1 AND name = 'Parque Ramiro Ruediger' LIMIT 1);
