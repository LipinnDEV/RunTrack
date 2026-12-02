CREATE TABLE goals (
    id           BIGINT        NOT NULL AUTO_INCREMENT,
    user_id      BIGINT        NOT NULL,
    goal_type    VARCHAR(30)   NOT NULL,
    target_value DECIMAL(8, 2) NOT NULL,
    created_at   DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at   DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_goals_user_type UNIQUE (user_id, goal_type),
    CONSTRAINT fk_goals_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT ck_goals_target CHECK (target_value > 0)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
