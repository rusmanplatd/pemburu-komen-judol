CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    google_id VARCHAR(255) UNIQUE,
    youtube_channel_id VARCHAR(255) UNIQUE,
    youtube_channel_handle VARCHAR(255) UNIQUE,
    email VARCHAR(255) UNIQUE,
    name VARCHAR(255),
    given_name VARCHAR(255),
    family_name VARCHAR(255),
    locale VARCHAR(50),
    verified_email BOOLEAN DEFAULT false,
    picture TEXT,
    google_tokens TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    last_login_at TIMESTAMP WITH TIME ZONE NOT NULL
);

COMMENT ON COLUMN users.youtube_channel_id IS 'The user''s YouTube channel ID';
COMMENT ON COLUMN users.given_name IS 'The user''s first name from Google profile';
COMMENT ON COLUMN users.family_name IS 'The user''s last name from Google profile';
COMMENT ON COLUMN users.locale IS 'The user''s preferred locale from Google profile';
COMMENT ON COLUMN users.verified_email IS 'Whether the user''s email has been verified by Google'; 