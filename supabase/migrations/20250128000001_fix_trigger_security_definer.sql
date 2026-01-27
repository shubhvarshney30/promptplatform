-- ============================================================================
-- Migration: Fix Trigger SECURITY DEFINER for Engagement Counts
-- Description: Triggers must run with elevated privileges to update counts
--              on posts that the liking/commenting user doesn't own
-- Run this in your Supabase SQL Editor
-- ============================================================================

-- ============================================================================
-- 1. FIX: Trigger functions need SECURITY DEFINER to bypass RLS
--    When user A likes user B's post, the trigger must update B's post
-- ============================================================================

-- Drop existing triggers first
DROP TRIGGER IF EXISTS trigger_update_post_likes_count ON public.post_likes;
DROP TRIGGER IF EXISTS trigger_update_post_saves_count ON public.post_saves;
DROP TRIGGER IF EXISTS trigger_update_post_comments_count ON public.comments;

-- Recreate function with SECURITY DEFINER (runs as function owner, bypasses RLS)
CREATE OR REPLACE FUNCTION public.update_post_likes_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.posts SET likes_count = COALESCE(likes_count, 0) + 1 WHERE id = NEW.post_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.posts SET likes_count = GREATEST(COALESCE(likes_count, 0) - 1, 0) WHERE id = OLD.post_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.update_post_saves_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.posts SET saves_count = COALESCE(saves_count, 0) + 1 WHERE id = NEW.post_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.posts SET saves_count = GREATEST(COALESCE(saves_count, 0) - 1, 0) WHERE id = OLD.post_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.update_post_comments_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.posts SET comments_count = COALESCE(comments_count, 0) + 1 WHERE id = NEW.post_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.posts SET comments_count = GREATEST(COALESCE(comments_count, 0) - 1, 0) WHERE id = OLD.post_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate triggers
CREATE TRIGGER trigger_update_post_likes_count
    AFTER INSERT OR DELETE ON public.post_likes
    FOR EACH ROW EXECUTE FUNCTION public.update_post_likes_count();

CREATE TRIGGER trigger_update_post_saves_count
    AFTER INSERT OR DELETE ON public.post_saves
    FOR EACH ROW EXECUTE FUNCTION public.update_post_saves_count();

CREATE TRIGGER trigger_update_post_comments_count
    AFTER INSERT OR DELETE ON public.comments
    FOR EACH ROW EXECUTE FUNCTION public.update_post_comments_count();

-- ============================================================================
-- 2. FIX: Notification triggers also need SECURITY DEFINER
-- ============================================================================

DROP TRIGGER IF EXISTS trigger_notify_on_like ON public.post_likes;
DROP TRIGGER IF EXISTS trigger_notify_on_comment ON public.comments;
DROP TRIGGER IF EXISTS trigger_notify_on_follow ON public.user_follows;

CREATE OR REPLACE FUNCTION public.create_like_notification()
RETURNS TRIGGER AS $$
DECLARE
    post_owner_id UUID;
BEGIN
    SELECT user_id INTO post_owner_id FROM public.posts WHERE id = NEW.post_id;
    
    -- Don't notify yourself
    IF post_owner_id IS NOT NULL AND post_owner_id != NEW.user_id THEN
        INSERT INTO public.notifications (recipient_id, actor_id, notification_type, entity_type, entity_id)
        VALUES (post_owner_id, NEW.user_id, 'like', 'post', NEW.post_id);
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.create_comment_notification()
RETURNS TRIGGER AS $$
DECLARE
    post_owner_id UUID;
BEGIN
    SELECT user_id INTO post_owner_id FROM public.posts WHERE id = NEW.post_id;
    
    -- Don't notify yourself
    IF post_owner_id IS NOT NULL AND post_owner_id != NEW.user_id THEN
        INSERT INTO public.notifications (recipient_id, actor_id, notification_type, entity_type, entity_id, content)
        VALUES (post_owner_id, NEW.user_id, 'comment', 'post', NEW.post_id, LEFT(NEW.content, 100));
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.create_follow_notification()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.notifications (recipient_id, actor_id, notification_type, entity_type, entity_id)
    VALUES (NEW.following_id, NEW.follower_id, 'follow', 'user', NEW.follower_id);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate notification triggers
CREATE TRIGGER trigger_notify_on_like
    AFTER INSERT ON public.post_likes
    FOR EACH ROW EXECUTE FUNCTION public.create_like_notification();

CREATE TRIGGER trigger_notify_on_comment
    AFTER INSERT ON public.comments
    FOR EACH ROW EXECUTE FUNCTION public.create_comment_notification();

CREATE TRIGGER trigger_notify_on_follow
    AFTER INSERT ON public.user_follows
    FOR EACH ROW EXECUTE FUNCTION public.create_follow_notification();

-- ============================================================================
-- 3. FIX: User count triggers also need SECURITY DEFINER
-- ============================================================================

DROP TRIGGER IF EXISTS trigger_update_user_posts_count ON public.posts;
DROP TRIGGER IF EXISTS trigger_update_follow_counts ON public.user_follows;

CREATE OR REPLACE FUNCTION public.update_user_posts_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.users SET posts_count = COALESCE(posts_count, 0) + 1 WHERE id = NEW.user_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.users SET posts_count = GREATEST(COALESCE(posts_count, 0) - 1, 0) WHERE id = OLD.user_id;
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        -- Handle publish/unpublish/delete changes
        IF OLD.is_published = true AND OLD.is_deleted = false AND (NEW.is_published = false OR NEW.is_deleted = true) THEN
            UPDATE public.users SET posts_count = GREATEST(COALESCE(posts_count, 0) - 1, 0) WHERE id = NEW.user_id;
        ELSIF (OLD.is_published = false OR OLD.is_deleted = true) AND NEW.is_published = true AND NEW.is_deleted = false THEN
            UPDATE public.users SET posts_count = COALESCE(posts_count, 0) + 1 WHERE id = NEW.user_id;
        END IF;
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.update_follow_counts()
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_update_user_posts_count
    AFTER INSERT OR UPDATE OR DELETE ON public.posts
    FOR EACH ROW EXECUTE FUNCTION public.update_user_posts_count();

CREATE TRIGGER trigger_update_follow_counts
    AFTER INSERT OR DELETE ON public.user_follows
    FOR EACH ROW EXECUTE FUNCTION public.update_follow_counts();

-- ============================================================================
-- 4. RECALCULATE ALL COUNTS TO FIX ANY EXISTING DISCREPANCIES
-- ============================================================================

-- Fix post counts
UPDATE public.posts p SET 
    likes_count = (SELECT COUNT(*) FROM public.post_likes l WHERE l.post_id = p.id),
    comments_count = (SELECT COUNT(*) FROM public.comments c WHERE c.post_id = p.id AND c.is_deleted = false),
    saves_count = (SELECT COUNT(*) FROM public.post_saves s WHERE s.post_id = p.id);

-- Fix user counts
UPDATE public.users u SET
    posts_count = (SELECT COUNT(*) FROM public.posts p WHERE p.user_id = u.id AND p.is_published = true AND p.is_deleted = false),
    followers_count = (SELECT COUNT(*) FROM public.user_follows f WHERE f.following_id = u.id),
    following_count = (SELECT COUNT(*) FROM public.user_follows f WHERE f.follower_id = u.id);

-- ============================================================================
-- 5. SUCCESS MESSAGE
-- ============================================================================

SELECT 'All trigger functions updated with SECURITY DEFINER! Likes/comments will now update counts correctly.' as message;
