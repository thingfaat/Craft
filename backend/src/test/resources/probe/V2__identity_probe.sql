CREATE TABLE ${flyway:defaultSchema}.identity_probe (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    probe_key VARCHAR(64) NOT NULL UNIQUE
);
