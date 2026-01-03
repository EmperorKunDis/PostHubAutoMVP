-- PostHub Database Initialization Script
-- This script runs automatically when PostgreSQL container starts for the first time

-- Enable UUID extension for generating UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgvector extension for AI embeddings/similarity search
CREATE EXTENSION IF NOT EXISTS "vector";

-- Enable trigram extension for fuzzy text search
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Enable full text search functions
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- Create custom text search configuration for Czech language (optional)
-- Useful for content search functionality
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_ts_config WHERE cfgname = 'czech') THEN
        CREATE TEXT SEARCH CONFIGURATION czech (COPY = simple);
        ALTER TEXT SEARCH CONFIGURATION czech
            ALTER MAPPING FOR word, hword, hword_part WITH unaccent, simple;
    END IF;
END
$$;

-- Log successful initialization
DO $$
BEGIN
    RAISE NOTICE 'PostHub database extensions initialized successfully';
    RAISE NOTICE 'Extensions enabled: uuid-ossp, vector, pg_trgm, unaccent';
END
$$;
