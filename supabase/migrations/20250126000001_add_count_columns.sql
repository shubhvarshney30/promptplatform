-- ============================================================================
-- Migration: Add missing count columns to users table
-- Description: Adds posts_count, followers_count, following_count if they don't exist
-- Run this in your Supabase SQL Editor
-- ============================================================================

-- Add posts_count column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'posts_count'
    ) THEN
        ALTER TABLE public.users ADD COLUMN posts_count INT DEFAULT 0;
    END IF;
END $$;

-- Add followers_count column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'followers_count'
    ) THEN
        ALTER TABLE public.users ADD COLUMN followers_count INT DEFAULT 0;
    END IF;
END $$;

-- Add following_count column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'following_count'
    ) THEN
        ALTER TABLE public.users ADD COLUMN following_count INT DEFAULT 0;
    END IF;
END $$;

-- Update existing counts based on actual data
UPDATE public.users u
SET posts_count = (
    SELECT COUNT(*) FROM public.posts p 
    WHERE p.user_id = u.id 
    AND p.is_published = true 
    AND p.is_deleted = false
);

UPDATE public.users u
SET followers_count = (
    SELECT COUNT(*) FROM public.user_follows f 
    WHERE f.following_id = u.id
);

UPDATE public.users u
SET following_count = (
    SELECT COUNT(*) FROM public.user_follows f 
    WHERE f.follower_id = u.id
);

-- ============================================================================
-- Create or replace trigger function to update posts_count
-- ============================================================================
CREATE OR REPLACE FUNCTION update_user_posts_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.users SET posts_count = COALESCE(posts_count, 0) + 1 WHERE id = NEW.user_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.users SET posts_count = GREATEST(COALESCE(posts_count, 0) - 1, 0) WHERE id = OLD.user_id;
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        -- Handle publish/unpublish/delete
        IF OLD.is_published = true AND OLD.is_deleted = false AND (NEW.is_published = false OR NEW.is_deleted = true) THEN
            UPDATE public.users SET posts_count = GREATEST(COALESCE(posts_count, 0) - 1, 0) WHERE id = NEW.user_id;
        ELSIF (OLD.is_published = false OR OLD.is_deleted = true) AND NEW.is_published = true AND NEW.is_deleted = false THEN
            UPDATE public.users SET posts_count = COALESCE(posts_count, 0) + 1 WHERE id = NEW.user_id;
        END IF;
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if exists and recreate
DROP TRIGGER IF EXISTS trigger_update_user_posts_count ON public.posts;
CREATE TRIGGER trigger_update_user_posts_count
    AFTER INSERT OR UPDATE OR DELETE ON public.posts
    FOR EACH ROW EXECUTE FUNCTION update_user_posts_count();

-- ============================================================================
-- Create or replace trigger function to update follower/following counts
-- ============================================================================
CREATE OR REPLACE FUNCTION update_follow_counts()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.users SET followers_count = COALESCE(followers_count, 0) + 1 WHERE id = NEW.following_id;
        UPDATE public.users SET following_count = COALESCE(following_count, 0) + 1 WHERE id = NEW.follower_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.users SET followers_count = GREATEST(COALESCE(followers_count, 0) - 1, 0) WHERE id = OLD.following_id;
        UPDATE public.users SET following_count = GREATEST(COALESCE(following_count, 0) - 1, 0) WHERE id = OLD.follower_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if exists and recreate
DROP TRIGGER IF EXISTS trigger_update_follow_counts ON public.user_follows;
CREATE TRIGGER trigger_update_follow_counts
    AFTER INSERT OR DELETE ON public.user_follows
    FOR EACH ROW EXECUTE FUNCTION update_follow_counts();

-- Success message
SELECT 'Migration complete! posts_count, followers_count, and following_count columns added and triggers created.' as message;
