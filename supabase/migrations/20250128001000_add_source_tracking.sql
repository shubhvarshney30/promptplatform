-- Add source tracking columns to posts table for telegram scraper
-- This allows us to detect and skip duplicate posts

ALTER TABLE posts 
ADD COLUMN IF NOT EXISTS source_channel_id TEXT,
ADD COLUMN IF NOT EXISTS source_message_id BIGINT;

-- Create index for efficient duplicate lookup
CREATE INDEX IF NOT EXISTS idx_posts_source 
ON posts(source_channel_id, source_message_id) 
WHERE source_channel_id IS NOT NULL;

-- Add comment for documentation
COMMENT ON COLUMN posts.source_channel_id IS 'Telegram channel ID where post was scraped from';
COMMENT ON COLUMN posts.source_message_id IS 'Telegram message ID for duplicate detection';
