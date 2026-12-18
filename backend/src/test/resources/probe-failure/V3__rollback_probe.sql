CREATE TABLE ${flyway:defaultSchema}.rollback_probe (id INTEGER PRIMARY KEY);
INSERT INTO ${flyway:defaultSchema}.rollback_probe VALUES (1), (1);
