CREATE TABLE IF NOT EXISTS blacklisted_words (
    id SERIAL PRIMARY KEY,
    word TEXT NOT NULL UNIQUE,
    description TEXT,
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

ALTER TABLE blacklisted_words 
ADD CONSTRAINT fk_blacklisted_words_user
FOREIGN KEY (created_by) 
REFERENCES users(id)
ON DELETE RESTRICT; 

CREATE INDEX idx_blacklisted_words_word ON blacklisted_words(word); 