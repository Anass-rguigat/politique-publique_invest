-- Parcours investissement schema (contact details live on authorizations only).
-- administrations: name, type, description, active
-- authorizations: mission, address, phone, email (no separate city)

CREATE TABLE IF NOT EXISTS sectors (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(180) NOT NULL UNIQUE,
    description VARCHAR(1000),
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS activities (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(180) NOT NULL UNIQUE,
    description VARCHAR(1000),
    sector_id BIGINT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_activity_sector FOREIGN KEY (sector_id) REFERENCES sectors (id)
);

CREATE TABLE IF NOT EXISTS investment_projects (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(180) NOT NULL UNIQUE,
    description VARCHAR(1000),
    activity_id BIGINT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_project_activity FOREIGN KEY (activity_id) REFERENCES activities (id)
);

CREATE TABLE IF NOT EXISTS land_types (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(180) NOT NULL UNIQUE,
    description VARCHAR(1000),
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS nationalities (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(180) NOT NULL UNIQUE,
    description VARCHAR(1000),
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS administrations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL UNIQUE,
    type VARCHAR(80),
    description VARCHAR(1000),
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS documents (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL UNIQUE,
    description VARCHAR(1000),
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS authorizations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL UNIQUE,
    administration_id BIGINT NOT NULL,
    duration_days INT NOT NULL,
    url VARCHAR(500),
    mission VARCHAR(2000) NULL,
    address VARCHAR(1000) NULL,
    phone VARCHAR(500) NULL,
    email VARCHAR(255) NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_auth_admin FOREIGN KEY (administration_id) REFERENCES administrations (id)
);

CREATE TABLE IF NOT EXISTS authorization_document (
    authorization_id BIGINT NOT NULL,
    document_id BIGINT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    PRIMARY KEY (authorization_id, document_id),
    CONSTRAINT fk_ad_auth FOREIGN KEY (authorization_id) REFERENCES authorizations (id),
    CONSTRAINT fk_ad_doc FOREIGN KEY (document_id) REFERENCES documents (id)
);

CREATE TABLE IF NOT EXISTS scenarios (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    excel_code VARCHAR(40) NOT NULL,
    sector_id BIGINT NOT NULL,
    activity_id BIGINT NOT NULL,
    investment_project_id BIGINT NOT NULL,
    land_type_id BIGINT NOT NULL,
    nationality_id BIGINT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uk_scenario_key UNIQUE (activity_id, investment_project_id, land_type_id, nationality_id),
    CONSTRAINT fk_sc_sector FOREIGN KEY (sector_id) REFERENCES sectors (id),
    CONSTRAINT fk_sc_activity FOREIGN KEY (activity_id) REFERENCES activities (id),
    CONSTRAINT fk_sc_project FOREIGN KEY (investment_project_id) REFERENCES investment_projects (id),
    CONSTRAINT fk_sc_land FOREIGN KEY (land_type_id) REFERENCES land_types (id),
    CONSTRAINT fk_sc_nat FOREIGN KEY (nationality_id) REFERENCES nationalities (id)
);

CREATE TABLE IF NOT EXISTS scenario_authorization (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    scenario_id BIGINT NOT NULL,
    authorization_id BIGINT NOT NULL,
    step_order INT NOT NULL,
    duration_days INT NOT NULL,
    description VARCHAR(2000),
    CONSTRAINT uk_scenario_step UNIQUE (scenario_id, step_order),
    CONSTRAINT fk_sa_scenario FOREIGN KEY (scenario_id) REFERENCES scenarios (id) ON DELETE CASCADE,
    CONSTRAINT fk_sa_auth FOREIGN KEY (authorization_id) REFERENCES authorizations (id)
);

CREATE TABLE IF NOT EXISTS scenario_link (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    scenario_id BIGINT NOT NULL,
    url VARCHAR(500) NOT NULL,
    CONSTRAINT fk_sl_scenario FOREIGN KEY (scenario_id) REFERENCES scenarios (id) ON DELETE CASCADE
);

CREATE INDEX idx_activity_sector ON activities (sector_id);
CREATE INDEX idx_project_activity ON investment_projects (activity_id);
CREATE INDEX idx_sa_scenario ON scenario_authorization (scenario_id);
