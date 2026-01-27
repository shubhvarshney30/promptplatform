# PromptsAi Database Design & Architecture

> Complete database schema, relationships, and implementation guide for Supabase/PostgreSQL.

---

## Table of Contents

1. [Database Overview](#1-database-overview)
2. [Entity Relationship Diagram](#2-entity-relationship-diagram)
3. [Core Tables](#3-core-tables)
4. [Engagement Tables](#4-engagement-tables)
5. [Social Tables](#5-social-tables)
6. [Community Tables](#6-community-tables)
7. [Analytics Tables](#7-analytics-tables)
8. [Indexes & Performance](#8-indexes--performance)
9. [Triggers & Functions](#9-triggers--functions)
10. [Row Level Security (RLS)](#10-row-level-security-rls)
11. [Seed Data](#11-seed-data)
12. [Migration Scripts](#12-migration-scripts)

---

## 1. Database Overview

### Tech Stack
- **Database**: PostgreSQL 15+ (via Supabase)
- **Auth**: Supabase Auth (integrated with `auth.users`)
- **Real-time**: Supabase Realtime (for community chat)
- **Storage**: Supabase Storage (for images)

### Design Principles
- **UUID Primary Keys**: All tables use UUID for distributed-friendly IDs
- **Soft Deletes**: Critical tables use `is_deleted` flag instead of hard deletes
- **Denormalization**: Engagement counts stored on parent tables for read performance
- **Timestamps**: All tables include `created_at` and `updated_at`
- **Foreign Keys**: Cascade deletes for user-owned data

### Table Summary

| Category | Tables |
|----------|--------|
| **Core** | `users`, `user_preferences`, `posts`, `post_drafts` |
| **Engagement** | `post_likes`, `post_saves`, `post_views`, `comments` |
| **Social** | `user_follows`, `notifications`, `notification_preferences` |
| **Community** | `community_channels`, `community_messages`, `community_message_likes`, `community_channel_members`, `community_moderators` |
| **Analytics** | `ai_enhancement_logs`, `user_rate_limits`, `search_queries` |

---

## 2. Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o{ posts : creates
    users ||--o{ comments : writes
    users ||--o{ post_likes : gives
    users ||--o{ post_saves : saves
    users ||--o{ post_views : views
    users ||--|| user_preferences : has
    users ||--o{ user_follows : follows
    users ||--o{ notifications : receives
    users ||--o{ community_messages : sends
    
    posts ||--o{ post_likes : receives
    posts ||--o{ post_saves : receives
    posts ||--o{ post_views : receives
    posts ||--o{ comments : has
    
    community_channels ||--o{ community_messages : contains
    community_channels ||--o{ community_channel_members : has
    community_channels ||--o{ community_moderators : managed_by
    
    community_messages ||--o{ community_message_likes : receives
    community_messages ||--o{ community_messages : replies_to
```

---

## 3. Core Tables

### 3.1 users

The central user table. Linked to Supabase `auth.users` via UUID.

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255),  -- null for OAuth users
    auth_provider VARCHAR(20) DEFAULT 'email',  -- 'email', 'google', 'magic_link'
    email_verified BOOLEAN DEFAULT false,
    profile_picture_url TEXT,
    bio TEXT,
    website_url TEXT,
    twitter_handle VARCHAR(50),
    
    -- Privacy settings
    show_liked_posts BOOLEAN DEFAULT true,
    
    -- Flags
    is_creator BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_login_at TIMESTAMPTZ,
    
    -- Denormalized counts (updated via triggers)
    posts_count INT DEFAULT 0,
    followers_count INT DEFAULT 0,
    following_count INT DEFAULT 0,
    
    -- V2 Fields (add when needed)
    subscription_tier VARCHAR(20) DEFAULT 'free',
    total_earnings DECIMAL(10,2) DEFAULT 0,
    verified_badge BOOLEAN DEFAULT false
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_created_at ON users(created_at);
CREATE INDEX idx_users_active ON users(is_active) WHERE is_active = true;
```

### 3.2 user_preferences

Stores onboarding preferences for personalized feed.

```sql
CREATE TABLE user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    interests TEXT[],  -- ['ai-art', 'photography', 'character-design']
    ai_tools TEXT[],   -- ['midjourney', 'dalle', 'chatgpt']
    completed_onboarding BOOLEAN DEFAULT false,
    onboarding_completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_user_preferences_user_id ON user_preferences(user_id);
```

### 3.3 posts

The main content table storing AI-generated images and prompts.

```sql
CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Content
    title VARCHAR(200) NOT NULL,
    description TEXT,
    
    -- AI Image
    image_url TEXT NOT NULL,
    image_width INT,
    image_height INT,
    thumbnail_url TEXT,
    
    -- Prompt Data
    prompt_text TEXT NOT NULL,
    negative_prompt TEXT,
    ai_tool VARCHAR(50) NOT NULL,  -- 'midjourney', 'dalle', 'stable-diffusion'
    model_version VARCHAR(50),
    
    -- Categorization
    category VARCHAR(50),
    tags TEXT[],
    
    -- Engagement (denormalized)
    likes_count INT DEFAULT 0,
    comments_count INT DEFAULT 0,
    saves_count INT DEFAULT 0,
    views_count INT DEFAULT 0,
    
    -- Flags
    is_published BOOLEAN DEFAULT true,
    is_nsfw BOOLEAN DEFAULT false,
    is_deleted BOOLEAN DEFAULT false,
    
    -- Full-text search
    search_vector tsvector,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- V2 Fields
    is_premium BOOLEAN DEFAULT false,
    remix_parent_id UUID REFERENCES posts(id),
    remix_count INT DEFAULT 0
);

-- Indexes
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX idx_posts_category ON posts(category);
CREATE INDEX idx_posts_ai_tool ON posts(ai_tool);
CREATE INDEX idx_posts_engagement ON posts(likes_count DESC, created_at DESC);
CREATE INDEX idx_posts_tags ON posts USING GIN(tags);
CREATE INDEX idx_posts_search ON posts USING GIN(search_vector);
CREATE INDEX idx_posts_published ON posts(created_at DESC) WHERE is_published = true AND is_deleted = false;
```

### 3.4 post_drafts

Temporary storage for post drafts (one per user).

```sql
CREATE TABLE post_drafts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    draft_data JSONB NOT NULL,  -- stores entire form state
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_post_drafts_user_id ON post_drafts(user_id);
```

---

## 4. Engagement Tables

### 4.1 post_likes

Tracks which users liked which posts.

```sql
CREATE TABLE post_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(post_id, user_id)
);

CREATE INDEX idx_post_likes_post_id ON post_likes(post_id);
CREATE INDEX idx_post_likes_user_id ON post_likes(user_id);
```

### 4.2 post_saves

Tracks which users saved/bookmarked which posts.

```sql
CREATE TABLE post_saves (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(post_id, user_id)
);

CREATE INDEX idx_post_saves_post_id ON post_saves(post_id);
CREATE INDEX idx_post_saves_user_id ON post_saves(user_id);
```

### 4.3 post_views

Tracks post views for analytics (allows anonymous).

```sql
CREATE TABLE post_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,  -- null for anonymous
    ip_address INET,
    user_agent TEXT,
    viewed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_post_views_post_id ON post_views(post_id);
CREATE INDEX idx_post_views_viewed_at ON post_views(viewed_at);
```

### 4.4 comments

Comments on posts with support for nested replies.

```sql
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    parent_comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,  -- for nested replies
    content TEXT NOT NULL,
    is_edited BOOLEAN DEFAULT false,
    is_deleted BOOLEAN DEFAULT false,
    likes_count INT DEFAULT 0,  -- V2
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_comments_post_id ON comments(post_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);
CREATE INDEX idx_comments_parent ON comments(parent_comment_id);
```

---

## 5. Social Tables

### 5.1 user_follows

Tracks follower/following relationships.

```sql
CREATE TABLE user_follows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    follower_id UUID REFERENCES users(id) ON DELETE CASCADE,
    following_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(follower_id, following_id),
    CHECK(follower_id != following_id)  -- can't follow yourself
);

CREATE INDEX idx_user_follows_follower ON user_follows(follower_id);
CREATE INDEX idx_user_follows_following ON user_follows(following_id);
```

### 5.2 notifications

In-app notifications for user activity.

```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id UUID REFERENCES users(id) ON DELETE CASCADE,
    actor_id UUID REFERENCES users(id) ON DELETE CASCADE,
    notification_type VARCHAR(50) NOT NULL,  -- 'like', 'comment', 'follow', 'reply'
    entity_type VARCHAR(50),  -- 'post', 'comment'
    entity_id UUID,
    content TEXT,  -- preview text
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- V2 Fields
    is_emailed BOOLEAN DEFAULT false,
    is_pushed BOOLEAN DEFAULT false
);

CREATE INDEX idx_notifications_recipient ON notifications(recipient_id, created_at DESC);
CREATE INDEX idx_notifications_unread ON notifications(recipient_id, is_read) WHERE is_read = false;
```

### 5.3 notification_preferences

User preferences for notification delivery (V2).

```sql
CREATE TABLE notification_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    email_on_like BOOLEAN DEFAULT false,
    email_on_comment BOOLEAN DEFAULT true,
    email_on_follow BOOLEAN DEFAULT true,
    email_on_reply BOOLEAN DEFAULT true,
    push_on_like BOOLEAN DEFAULT true,
    push_on_comment BOOLEAN DEFAULT true,
    push_on_follow BOOLEAN DEFAULT true,
    email_digest_frequency VARCHAR(20) DEFAULT 'daily',  -- 'none', 'daily', 'weekly'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 6. Community Tables

### 6.1 community_channels

Pre-seeded channels for AI tool discussions.

```sql
CREATE TABLE community_channels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(10),  -- emoji
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Denormalized stats
    member_count INT DEFAULT 0,
    message_count INT DEFAULT 0
);

CREATE INDEX idx_community_channels_slug ON community_channels(slug);
```

### 6.2 community_messages

Chat messages in community channels.

```sql
CREATE TABLE community_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel_id UUID REFERENCES community_channels(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    parent_message_id UUID REFERENCES community_messages(id),  -- for threads
    content TEXT NOT NULL,
    image_url TEXT,
    is_pinned BOOLEAN DEFAULT false,
    is_edited BOOLEAN DEFAULT false,
    is_deleted BOOLEAN DEFAULT false,
    likes_count INT DEFAULT 0,
    replies_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_community_messages_channel ON community_messages(channel_id, created_at DESC);
CREATE INDEX idx_community_messages_parent ON community_messages(parent_message_id);
CREATE INDEX idx_community_messages_user ON community_messages(user_id);
CREATE INDEX idx_community_messages_pinned ON community_messages(channel_id, is_pinned) WHERE is_pinned = true;
```

### 6.3 community_message_likes

Likes on community messages.

```sql
CREATE TABLE community_message_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id UUID REFERENCES community_messages(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(message_id, user_id)
);

CREATE INDEX idx_community_likes_message ON community_message_likes(message_id);
```

### 6.4 community_channel_members

Tracks channel membership and online status.

```sql
CREATE TABLE community_channel_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel_id UUID REFERENCES community_channels(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    last_seen_at TIMESTAMPTZ DEFAULT NOW(),
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(channel_id, user_id)
);

CREATE INDEX idx_community_members_channel ON community_channel_members(channel_id);
CREATE INDEX idx_community_members_online ON community_channel_members(channel_id, last_seen_at)
    WHERE last_seen_at > NOW() - INTERVAL '5 minutes';
```

### 6.5 community_moderators

Channel moderator assignments.

```sql
CREATE TABLE community_moderators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel_id UUID REFERENCES community_channels(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    assigned_by UUID REFERENCES users(id),
    
    UNIQUE(channel_id, user_id)
);
```

---

## 7. Analytics Tables

### 7.1 ai_enhancement_logs

Logs of AI prompt enhancement requests.

```sql
CREATE TABLE ai_enhancement_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    original_prompt TEXT NOT NULL,
    enhanced_prompt TEXT,
    user_message TEXT NOT NULL,
    ai_response TEXT NOT NULL,
    ai_model VARCHAR(50),  -- 'gpt-4', 'claude-3'
    tokens_used INT,
    response_time_ms INT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- V2
    cost_usd DECIMAL(10,6)
);

CREATE INDEX idx_ai_enhancement_user_id ON ai_enhancement_logs(user_id);
CREATE INDEX idx_ai_enhancement_created_at ON ai_enhancement_logs(created_at);
```

### 7.2 user_rate_limits

Rate limiting for features like AI enhancement.

```sql
CREATE TABLE user_rate_limits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    feature VARCHAR(50) NOT NULL,  -- 'ai_enhancement', 'post_creation'
    request_count INT DEFAULT 0,
    window_start TIMESTAMPTZ NOT NULL,
    window_end TIMESTAMPTZ NOT NULL,
    
    UNIQUE(user_id, feature, window_start)
);

CREATE INDEX idx_rate_limits_user_feature ON user_rate_limits(user_id, feature);
```

### 7.3 search_queries

Logs of search queries for analytics and improvement.

```sql
CREATE TABLE search_queries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    query_text TEXT NOT NULL,
    result_count INT,
    clicked_result_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_search_queries_created_at ON search_queries(created_at);
CREATE INDEX idx_search_queries_query_text ON search_queries(query_text);
```

---

## 8. Indexes & Performance

### Composite Indexes for Common Queries

```sql
-- Feed query (published posts, sorted by date)
CREATE INDEX idx_posts_feed ON posts(created_at DESC, is_published)
    WHERE is_published = true AND is_deleted = false;

-- User's posts on profile
CREATE INDEX idx_posts_user_published ON posts(user_id, created_at DESC)
    WHERE is_published = true AND is_deleted = false;

-- Trending posts (engagement-based)
CREATE INDEX idx_posts_trending ON posts(likes_count DESC, created_at DESC)
    WHERE is_published = true AND is_deleted = false AND created_at > NOW() - INTERVAL '7 days';

-- Category + engagement
CREATE INDEX idx_posts_category_engagement ON posts(category, likes_count DESC, created_at DESC)
    WHERE is_published = true AND is_deleted = false;
```

### Materialized Views

```sql
-- User statistics (refresh every 15 minutes via cron)
CREATE MATERIALIZED VIEW user_stats AS
SELECT 
    u.id,
    u.username,
    COUNT(DISTINCT p.id) as posts_count,
    COUNT(DISTINCT f1.follower_id) as followers_count,
    COUNT(DISTINCT f2.following_id) as following_count
FROM users u
LEFT JOIN posts p ON p.user_id = u.id AND p.is_published = true
LEFT JOIN user_follows f1 ON f1.following_id = u.id
LEFT JOIN user_follows f2 ON f2.follower_id = u.id
GROUP BY u.id, u.username;

CREATE UNIQUE INDEX idx_user_stats_id ON user_stats(id);

-- Refresh command (run via pg_cron or external scheduler)
-- REFRESH MATERIALIZED VIEW CONCURRENTLY user_stats;
```

---

## 9. Triggers & Functions

### 9.1 Update Timestamps

```sql
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_posts_updated_at
    BEFORE UPDATE ON posts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ... repeat for other tables
```

### 9.2 Full-Text Search Vector

```sql
CREATE OR REPLACE FUNCTION update_post_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector :=
        setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(NEW.prompt_text, '')), 'C') ||
        setweight(to_tsvector('english', array_to_string(COALESCE(NEW.tags, '{}'), ' ')), 'B');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tsvector_update
    BEFORE INSERT OR UPDATE ON posts
    FOR EACH ROW EXECUTE FUNCTION update_post_search_vector();
```

### 9.3 Engagement Count Updates

```sql
-- Increment/decrement likes_count on posts table
CREATE OR REPLACE FUNCTION update_post_likes_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE posts SET likes_count = likes_count + 1 WHERE id = NEW.post_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE posts SET likes_count = likes_count - 1 WHERE id = OLD.post_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_likes_count
    AFTER INSERT OR DELETE ON post_likes
    FOR EACH ROW EXECUTE FUNCTION update_post_likes_count();

-- Similar triggers for saves_count, comments_count, etc.
```

### 9.4 Create Notification on Actions

```sql
CREATE OR REPLACE FUNCTION create_like_notification()
RETURNS TRIGGER AS $$
DECLARE
    post_owner_id UUID;
BEGIN
    SELECT user_id INTO post_owner_id FROM posts WHERE id = NEW.post_id;
    
    -- Don't notify yourself
    IF post_owner_id != NEW.user_id THEN
        INSERT INTO notifications (recipient_id, actor_id, notification_type, entity_type, entity_id)
        VALUES (post_owner_id, NEW.user_id, 'like', 'post', NEW.post_id);
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER notify_on_like
    AFTER INSERT ON post_likes
    FOR EACH ROW EXECUTE FUNCTION create_like_notification();
```

---

## 10. Row Level Security (RLS)

### Enable RLS on All Tables

```sql
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_saves ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_messages ENABLE ROW LEVEL SECURITY;
-- ... repeat for all tables
```

### Users Policies

```sql
-- Anyone can view active users
CREATE POLICY "Users are viewable by everyone"
    ON users FOR SELECT
    USING (is_active = true);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
    ON users FOR UPDATE
    USING (auth.uid() = id);
```

### Posts Policies

```sql
-- Anyone can view published posts
CREATE POLICY "Published posts are viewable by everyone"
    ON posts FOR SELECT
    USING (is_published = true AND is_deleted = false);

-- Users can insert their own posts
CREATE POLICY "Users can create posts"
    ON posts FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can update their own posts
CREATE POLICY "Users can update own posts"
    ON posts FOR UPDATE
    USING (auth.uid() = user_id);

-- Users can delete (soft) their own posts
CREATE POLICY "Users can delete own posts"
    ON posts FOR DELETE
    USING (auth.uid() = user_id);
```

### Notifications Policies

```sql
-- Users can only see their own notifications
CREATE POLICY "Users can view own notifications"
    ON notifications FOR SELECT
    USING (auth.uid() = recipient_id);

-- Users can update (mark read) their own notifications
CREATE POLICY "Users can update own notifications"
    ON notifications FOR UPDATE
    USING (auth.uid() = recipient_id);
```

---

## 11. Seed Data

### Community Channels

```sql
INSERT INTO community_channels (name, slug, icon, description) VALUES
    ('ChatGPT', 'chatgpt', '💬', 'OpenAI''s conversational AI'),
    ('Gemini', 'gemini', '✨', 'Google''s multimodal AI'),
    ('Claude', 'claude', '🤖', 'Anthropic''s AI assistant'),
    ('Midjourney', 'midjourney', '🎨', 'AI image generation'),
    ('DALL-E', 'dalle', '🖼️', 'OpenAI''s image generator'),
    ('Stable Diffusion', 'stable-diffusion', '🌊', 'Open-source image AI'),
    ('Leonardo AI', 'leonardo', '🦁', 'AI art and design'),
    ('Flux', 'flux', '⚡', 'Fast image generation'),
    ('Runway', 'runway', '🎬', 'Video and creative AI'),
    ('General', 'general', '🌐', 'General AI discussions');
```

### Interest Categories

```sql
-- For reference in user_preferences.interests
-- 'ai-art', 'photography', 'character-design', 'product-design',
-- 'marketing', 'code-generation', 'music-audio', 'video-animation',
-- '3d-architecture', 'other'
```

### AI Tools

```sql
-- For reference in posts.ai_tool
-- 'chatgpt', 'midjourney', 'dalle', 'stable-diffusion', 'claude',
-- 'leonardo', 'runway', 'elevenlabs', 'flux', 'other'
```

---

## 12. Migration Scripts

### V1 Initial Migration

Save as: `supabase/migrations/001_initial_schema.sql`

```sql
-- Run all CREATE TABLE statements from sections 3-7 above
-- Run all CREATE INDEX statements from section 8
-- Run all CREATE FUNCTION and CREATE TRIGGER from section 9
-- Run all RLS policies from section 10
-- Run seed data from section 11
```

### Running Migrations

```bash
# Using Supabase CLI
supabase db push

# Or apply directly
psql $DATABASE_URL -f supabase/migrations/001_initial_schema.sql
```

---

## Quick Reference

### Common Queries

```sql
-- Get user's feed (personalized)
SELECT p.*, u.username, u.profile_picture_url
FROM posts p
JOIN users u ON p.user_id = u.id
WHERE p.is_published = true AND p.is_deleted = false
  AND p.category = ANY(SELECT interests FROM user_preferences WHERE user_id = $user_id)
ORDER BY p.created_at DESC
LIMIT 20;

-- Check if user liked a post
SELECT EXISTS(SELECT 1 FROM post_likes WHERE post_id = $post_id AND user_id = $user_id);

-- Get trending posts
SELECT p.*, u.username
FROM posts p
JOIN users u ON p.user_id = u.id
WHERE p.is_published = true
  AND p.created_at > NOW() - INTERVAL '7 days'
ORDER BY (p.likes_count + p.comments_count * 3 + p.saves_count * 5) DESC
LIMIT 50;

-- Full-text search
SELECT p.*, ts_rank(search_vector, query) as rank
FROM posts p, plainto_tsquery('english', $search_term) query
WHERE search_vector @@ query AND is_published = true
ORDER BY rank DESC, created_at DESC
LIMIT 20;
```

---

## Notes

- **Performance**: Use `EXPLAIN ANALYZE` on slow queries
- **Backups**: Supabase handles automated backups
- **Scaling**: Consider read replicas when DAU > 10K
- **Archiving**: Move posts older than 1 year to cold storage (V3)
