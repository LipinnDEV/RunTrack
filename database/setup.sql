-- OPCIONAL: cria o banco e um usuário dedicado no MySQL local (rode no MySQL Workbench como root).
-- Se você usa o root no .env, não precisa deste script: o banco é criado sozinho na primeira execução.
-- Troque a senha abaixo e use a mesma em DB_PASSWORD (arquivo .env). As tabelas são criadas pelo Flyway.

CREATE DATABASE IF NOT EXISTS runtrack CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

CREATE USER IF NOT EXISTS 'runtrack'@'localhost' IDENTIFIED BY 'troque-esta-senha';
GRANT ALL PRIVILEGES ON runtrack.* TO 'runtrack'@'localhost';
FLUSH PRIVILEGES;
