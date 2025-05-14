-- Add pg_trgm extension for text similarity functions if not exists
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS comments (
    id SERIAL PRIMARY KEY,
    video_channel_id TEXT,
    video_id TEXT NOT NULL,
    author_channel_id TEXT,
    author_name TEXT,
    comment_id TEXT NOT NULL UNIQUE,
    comment_text TEXT NOT NULL,
    comment_display TEXT NOT NULL,
    is_spam BOOLEAN NOT NULL DEFAULT FALSE,
    is_stylized_text BOOLEAN NOT NULL DEFAULT FALSE,
    is_obfuscated_text BOOLEAN NOT NULL DEFAULT FALSE,
    is_blacklisted_words BOOLEAN NOT NULL DEFAULT FALSE,
    is_similar BOOLEAN NOT NULL DEFAULT FALSE,
    moderation_status TEXT NOT NULL,
    moderated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    published_at TIMESTAMP WITH TIME ZONE NOT NULL
);

ALTER TABLE comments 
ADD CONSTRAINT fk_comments_video_channel
FOREIGN KEY (video_channel_id) 
REFERENCES users(youtube_channel_id)
ON DELETE RESTRICT;

ALTER TABLE comments 
ADD CONSTRAINT fk_comments_video
FOREIGN KEY (video_id) 
REFERENCES videos(video_id)
ON DELETE RESTRICT;

ALTER TABLE comments 
ADD CONSTRAINT fk_comments_author_channel
FOREIGN KEY (author_channel_id) 
REFERENCES users(youtube_channel_id)
ON DELETE RESTRICT;

CREATE INDEX idx_comments_video_channel_id ON comments(video_channel_id);
CREATE INDEX idx_comments_video_id ON comments(video_id);
CREATE INDEX idx_comments_author_channel_id ON comments(author_channel_id);
CREATE INDEX idx_comments_moderation_status ON comments(moderation_status);
CREATE INDEX idx_comments_is_spam ON comments(is_spam); 
CREATE INDEX idx_comments_is_stylized_text ON comments(is_stylized_text);
CREATE INDEX idx_comments_is_obfuscated_text ON comments(is_obfuscated_text);
CREATE INDEX idx_comments_is_blacklisted_words ON comments(is_blacklisted_words); 
CREATE INDEX idx_comments_is_similar ON comments(is_similar); 

-- Create GIN index on comment_text for faster text similarity search
CREATE INDEX idx_comments_text_trgm ON comments USING GIN (comment_text gin_trgm_ops); 