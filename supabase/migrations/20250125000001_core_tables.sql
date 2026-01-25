-- ============================================================================
-- Migration: 001_core_tables
-- Description: Create core tables - users, user_preferences, posts, post_drafts
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- USERS TABLE
-- ============================================================================
-- Note: id references auth.users(id) from Supabase Auth
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    auth_provider VARCHAR(20) DEFAULT 'email',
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
    
    -- Denormalized counts
    posts_count INT DEFAULT 0,
    followers_count INT DEFAULT 0,
    following_count INT DEFAULT 0,
    
    -- V2 Fields (reserved)
    subscription_tier VARCHAR(20) DEFAULT 'free',
    total_earnings DECIMAL(10,2) DEFAULT 0,
    verified_badge BOOLEAN DEFAULT false,
    
    -- Constraints
    CONSTRAINT username_length CHECK (char_length(username) >= 3 AND char_length(username) <= 50),
    CONSTRAINT username_format CHECK (username ~ '^[a-zA-Z0-9_]+$')
);

-- Users Indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON public.users(created_at);
CREATE INDEX IF NOT EXISTS idx_users_active ON public.users(is_active) WHERE is_active = true;

-- ============================================================================
-- USER PREFERENCES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    interests TEXT[] DEFAULT '{}',
    ai_tools TEXT[] DEFAULT '{}',
    completed_onboarding BOOLEAN DEFAULT false,
    onboarding_completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Preferences Indexes
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON public.user_preferences(user_id);

-- ============================================================================
-- POSTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    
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
    ai_tool VARCHAR(50) NOT NULL,
    model_version VARCHAR(50),
    
    -- Categorization
    category VARCHAR(50),
    tags TEXT[] DEFAULT '{}',
    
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
    
    -- V2 Fields (reserved)
    is_premium BOOLEAN DEFAULT false,
    remix_parent_id UUID REFERENCES public.posts(id) ON DELETE SET NULL,
    remix_count INT DEFAULT 0,
    
    -- Constraints
    CONSTRAINT title_not_empty CHECK (char_length(title) > 0),
    CONSTRAINT prompt_not_empty CHECK (char_length(prompt_text) > 0)
);

-- Posts Indexes
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON public.posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_category ON public.posts(category);
CREATE INDEX IF NOT EXISTS idx_posts_ai_tool ON public.posts(ai_tool);
CREATE INDEX IF NOT EXISTS idx_posts_engagement ON public.posts(likes_count DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_tags ON public.posts USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_posts_search ON public.posts USING GIN(search_vector);
CREATE INDEX IF NOT EXISTS idx_posts_published ON public.posts(created_at DESC) 
    WHERE is_published = true AND is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_posts_user_published ON public.posts(user_id, created_at DESC) 
    WHERE is_published = true AND is_deleted = false;

-- ============================================================================
-- POST DRAFTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.post_drafts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    draft_data JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Post Drafts Indexes
CREATE INDEX IF NOT EXISTS idx_post_drafts_user_id ON public.post_drafts(user_id);

-- ============================================================================
-- COMMENTS
-- ============================================================================
COMMENT ON TABLE public.users IS 'User profiles linked to Supabase Auth';
COMMENT ON TABLE public.user_preferences IS 'User onboarding preferences for personalized feed';
COMMENT ON TABLE public.posts IS 'AI-generated content with prompts';
COMMENT ON TABLE public.post_drafts IS 'Temporary storage for post drafts (one per user)';
