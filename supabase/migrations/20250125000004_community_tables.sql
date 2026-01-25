-- ============================================================================
-- Migration: 004_community_tables
-- Description: Create community tables - channels, messages, likes, members, moderators
-- ============================================================================

-- ============================================================================
-- COMMUNITY CHANNELS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.community_channels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(10),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Denormalized stats
    member_count INT DEFAULT 0,
    message_count INT DEFAULT 0,
    
    -- Constraints
    CONSTRAINT slug_format CHECK (slug ~ '^[a-z0-9-]+$')
);

-- Community Channels Indexes
CREATE INDEX IF NOT EXISTS idx_community_channels_slug ON public.community_channels(slug);
CREATE INDEX IF NOT EXISTS idx_community_channels_active ON public.community_channels(is_active) 
    WHERE is_active = true;

-- ============================================================================
-- COMMUNITY MESSAGES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.community_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel_id UUID NOT NULL REFERENCES public.community_channels(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    parent_message_id UUID REFERENCES public.community_messages(id) ON DELETE SET NULL,
    content TEXT NOT NULL,
    image_url TEXT,
    is_pinned BOOLEAN DEFAULT false,
    is_edited BOOLEAN DEFAULT false,
    is_deleted BOOLEAN DEFAULT false,
    likes_count INT DEFAULT 0,
    replies_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT message_not_empty CHECK (char_length(content) > 0),
    CONSTRAINT message_max_length CHECK (char_length(content) <= 2000)
);

-- Community Messages Indexes
CREATE INDEX IF NOT EXISTS idx_community_messages_channel ON public.community_messages(channel_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_community_messages_parent ON public.community_messages(parent_message_id);
CREATE INDEX IF NOT EXISTS idx_community_messages_user ON public.community_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_community_messages_pinned ON public.community_messages(channel_id, is_pinned) 
    WHERE is_pinned = true;
CREATE INDEX IF NOT EXISTS idx_community_messages_active ON public.community_messages(channel_id, created_at DESC) 
    WHERE is_deleted = false;

-- ============================================================================
-- COMMUNITY MESSAGE LIKES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.community_message_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id UUID NOT NULL REFERENCES public.community_messages(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(message_id, user_id)
);

-- Community Message Likes Indexes
CREATE INDEX IF NOT EXISTS idx_community_likes_message ON public.community_message_likes(message_id);
CREATE INDEX IF NOT EXISTS idx_community_likes_user ON public.community_message_likes(user_id);

-- ============================================================================
-- COMMUNITY CHANNEL MEMBERS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.community_channel_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel_id UUID NOT NULL REFERENCES public.community_channels(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    last_seen_at TIMESTAMPTZ DEFAULT NOW(),
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(channel_id, user_id)
);

-- Community Channel Members Indexes
CREATE INDEX IF NOT EXISTS idx_community_members_channel ON public.community_channel_members(channel_id);
CREATE INDEX IF NOT EXISTS idx_community_members_user ON public.community_channel_members(user_id);
CREATE INDEX IF NOT EXISTS idx_community_members_online ON public.community_channel_members(channel_id, last_seen_at DESC);

-- ============================================================================
-- COMMUNITY MODERATORS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.community_moderators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel_id UUID NOT NULL REFERENCES public.community_channels(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    assigned_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    
    UNIQUE(channel_id, user_id)
);

-- Community Moderators Indexes
CREATE INDEX IF NOT EXISTS idx_community_moderators_channel ON public.community_moderators(channel_id);
CREATE INDEX IF NOT EXISTS idx_community_moderators_user ON public.community_moderators(user_id);

-- ============================================================================
-- COMMENTS
-- ============================================================================
COMMENT ON TABLE public.community_channels IS 'Pre-seeded channels for AI tool discussions';
COMMENT ON TABLE public.community_messages IS 'Chat messages in community channels';
COMMENT ON TABLE public.community_message_likes IS 'Likes on community messages';
COMMENT ON TABLE public.community_channel_members IS 'Tracks channel membership and online status';
COMMENT ON TABLE public.community_moderators IS 'Channel moderator assignments';
