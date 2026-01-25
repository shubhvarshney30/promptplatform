-- ============================================================================
-- Migration: 003_social_tables
-- Description: Create social tables - user_follows, notifications, notification_preferences
-- ============================================================================

-- ============================================================================
-- USER FOLLOWS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_follows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    follower_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(follower_id, following_id),
    CONSTRAINT no_self_follow CHECK (follower_id != following_id)
);

-- User Follows Indexes
CREATE INDEX IF NOT EXISTS idx_user_follows_follower ON public.user_follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_user_follows_following ON public.user_follows(following_id);
CREATE INDEX IF NOT EXISTS idx_user_follows_created_at ON public.user_follows(created_at DESC);

-- ============================================================================
-- NOTIFICATIONS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    actor_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    notification_type VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    content TEXT,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- V2 Fields
    is_emailed BOOLEAN DEFAULT false,
    is_pushed BOOLEAN DEFAULT false,
    
    -- Constraints
    CONSTRAINT valid_notification_type CHECK (
        notification_type IN ('like', 'comment', 'follow', 'reply', 'mention', 'system')
    )
);

-- Notifications Indexes
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON public.notifications(recipient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON public.notifications(recipient_id, is_read) 
    WHERE is_read = false;
CREATE INDEX IF NOT EXISTS idx_notifications_actor ON public.notifications(actor_id);
CREATE INDEX IF NOT EXISTS idx_notifications_entity ON public.notifications(entity_type, entity_id);

-- ============================================================================
-- NOTIFICATION PREFERENCES TABLE (V2)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.notification_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    
    -- Email preferences
    email_on_like BOOLEAN DEFAULT false,
    email_on_comment BOOLEAN DEFAULT true,
    email_on_follow BOOLEAN DEFAULT true,
    email_on_reply BOOLEAN DEFAULT true,
    email_digest_frequency VARCHAR(20) DEFAULT 'daily',
    
    -- Push preferences
    push_on_like BOOLEAN DEFAULT true,
    push_on_comment BOOLEAN DEFAULT true,
    push_on_follow BOOLEAN DEFAULT true,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT valid_digest_frequency CHECK (
        email_digest_frequency IN ('none', 'daily', 'weekly')
    )
);

-- ============================================================================
-- COMMENTS
-- ============================================================================
COMMENT ON TABLE public.user_follows IS 'Tracks follower/following relationships between users';
COMMENT ON TABLE public.notifications IS 'In-app notifications for user activity';
COMMENT ON TABLE public.notification_preferences IS 'User preferences for notification delivery';
