-- Script de création / remise à plat de la base de données PostgreSQL pour AcademiaConnect
--
-- IMPORTANT :
-- - En mode Django normal, il est recommandé d’utiliser les migrations
--   (`python manage.py migrate`) pour créer les tables.
-- - Ce script fournit une version SQL cohérente avec les modèles actuels
--   (`api.Utilisateur`, `api.Universite`, `api.Offre`, `api.Candidature`)
--   et nettoie les anciennes tables devenues inutiles.

-- 1. Création de la base de données (à exécuter séparément si nécessaire)
--    Adaptez le nom, l’utilisateur et le mot de passe à votre contexte.
--
-- CREATE DATABASE pfe_db;
-- CREATE USER pfe_user WITH PASSWORD 'pfe_password';
-- GRANT ALL PRIVILEGES ON DATABASE pfe_db TO pfe_user;

-- 2. Nettoyage des anciennes tables non utilisées par le code actuel
--    (anciennes tables de profils séparés et ancienne table Ecole).

DROP TABLE IF EXISTS api_chercheur CASCADE;
DROP TABLE IF EXISTS api_etudiant CASCADE;
DROP TABLE IF EXISTS api_recruteur CASCADE;
DROP TABLE IF EXISTS api_ecole CASCADE;


-- 3. Tables principales alignées avec les modèles Django
-- --------------------------------------------------------------------
-- Table Utilisateur (api_utilisateur)
-- Correspond à `api.models.Utilisateur` (hérite de AbstractUser)

CREATE TABLE IF NOT EXISTS api_utilisateur (
    id           BIGSERIAL PRIMARY KEY,
    password     VARCHAR(128) NOT NULL,
    last_login   TIMESTAMP WITH TIME ZONE,
    is_superuser BOOLEAN NOT NULL DEFAULT FALSE,
    username     VARCHAR(150) UNIQUE NOT NULL,
    first_name   VARCHAR(150) NOT NULL DEFAULT '',
    last_name    VARCHAR(150) NOT NULL DEFAULT '',
    email        VARCHAR(254) UNIQUE NOT NULL,
    is_staff     BOOLEAN NOT NULL DEFAULT FALSE,
    is_active    BOOLEAN NOT NULL DEFAULT TRUE,
    date_joined  TIMESTAMP WITH TIME ZONE NOT NULL,

    -- Champ de rôle/type fusionné
    "type"       VARCHAR(20) NOT NULL DEFAULT 'etudiant',

    -- Champs de profil supplémentaires
    telephone    VARCHAR(20),
    localisation VARCHAR(100),
    bio          TEXT,
    cv_pdf       VARCHAR(200)
);


-- Table Universite (api_universite)
-- Correspond à `api.models.Universite`

CREATE TABLE IF NOT EXISTS api_universite (
    id                      BIGSERIAL PRIMARY KEY,
    nom                     VARCHAR(200) NOT NULL,
    ville                   VARCHAR(100) NOT NULL,
    description             TEXT,
    site_web                VARCHAR(200),
    seuil                   DOUBLE PRECISION,
    date_concours           DATE,
    date_debut_inscription  DATE,
    date_fin_inscription    DATE,
    filieres                TEXT,
    type_bac_cible          VARCHAR(200),
    statut                  VARCHAR(20) NOT NULL DEFAULT 'Ouvert'
);


-- Table Offre (api_offre)
-- Correspond à `api.models.Offre`

CREATE TABLE IF NOT EXISTS api_offre (
    id               BIGSERIAL PRIMARY KEY,
    recruteur_id     BIGINT NOT NULL REFERENCES api_utilisateur(id) ON DELETE CASCADE,
    titre            VARCHAR(200) NOT NULL,
    "type"           VARCHAR(20) NOT NULL,
    localisation     VARCHAR(100) NOT NULL,
    salaire          VARCHAR(50),
    description      TEXT NOT NULL,
    competences      TEXT,
    statut           VARCHAR(20) NOT NULL DEFAULT 'Ouvert',
    date_publication TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);


-- Table Candidature (api_candidature)
-- Correspond à `api.models.Candidature`

CREATE TABLE IF NOT EXISTS api_candidature (
    id               BIGSERIAL PRIMARY KEY,
    offre_id         BIGINT NOT NULL REFERENCES api_offre(id) ON DELETE CASCADE,
    chercheur_id     BIGINT NOT NULL REFERENCES api_utilisateur(id) ON DELETE CASCADE,
    date_candidature TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    statut           VARCHAR(20) NOT NULL DEFAULT 'En attente',
    message          TEXT,

    CONSTRAINT api_candidature_unique_offre_chercheur
        UNIQUE (offre_id, chercheur_id)
);


-- 4. Index pour optimiser les recherches

CREATE INDEX IF NOT EXISTS idx_utilisateur_email
    ON api_utilisateur(email);

CREATE INDEX IF NOT EXISTS idx_offre_recruteur
    ON api_offre(recruteur_id);

CREATE INDEX IF NOT EXISTS idx_candidature_offre
    ON api_candidature(offre_id);

CREATE INDEX IF NOT EXISTS idx_candidature_chercheur
    ON api_candidature(chercheur_id);

