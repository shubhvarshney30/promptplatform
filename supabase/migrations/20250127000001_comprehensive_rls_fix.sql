-- ============================================================================
-- Migration: Comprehensive RLS Policy Fix
-- Description: Fixes all RLS policy issues for proper data access
-- Run this in your Supabase SQL Editor
-- ============================================================================

-- ============================================================================
-- 1. FIX USERS TABLE POLICIES
-- ============================================================================

-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Users are viewable by everyone" ON public.users;

-- Create new policy that allows NULL or TRUE for is_active
CREATE POLICY "Users are viewable by everyone"
    ON public.users FOR SELECT
    USING (is_active IS NOT FALSE);

-- Update all NULL is_active to TRUE
UPDATE public.users SET is_active = true WHERE is_active IS NULL;

-- ============================================================================
-- 2. FIX POSTS TABLE POLICIES FOR PROFILE POSTS
-- ============================================================================

-- The existing policies should work, but let's ensure they're correct
DROP POLICY IF EXISTS "Published posts are viewable by everyone" ON public.posts;
DROP POLICY IF EXISTS "Users can view own posts" ON public.posts;

-- Anyone can view published, non-deleted posts
CREATE POLICY "Published posts are viewable by everyone"
    ON public.posts FOR SELECT
    USING (is_published = true AND is_deleted = false);

-- Users can also see their own unpublished/deleted posts
CREATE POLICY "Users can view own posts"
    ON public.posts FOR SELECT
    USING (auth.uid() = user_id);

-- ============================================================================
-- 3. FIX POST_LIKES VISIBILITY - Make likes public (fixes "only own likes shown")
-- ============================================================================

-- Drop and recreate the policy to ensure it's correct
DROP POLICY IF EXISTS "Likes are viewable by everyone" ON public.post_likes;

-- Anyone can see all likes
CREATE POLICY "Likes are viewable by everyone"
    ON public.post_likes FOR SELECT
    USING (true);

-- ============================================================================
-- 4. FIX POST_SAVES VISIBILITY - Only own saves should be visible
-- ============================================================================

-- This should already be correct but let's ensure
DROP POLICY IF EXISTS "Users can view own saves" ON public.post_saves;

CREATE POLICY "Users can view own saves"
    ON public.post_saves FOR SELECT
    USING (auth.uid() = user_id);

-- ============================================================================
-- 5. FIX USER_FOLLOWS VISIBILITY
-- ============================================================================

DROP POLICY IF EXISTS "Follows are viewable by everyone" ON public.user_follows;

CREATE POLICY "Follows are viewable by everyone"
    ON public.user_follows FOR SELECT
    USING (true);

-- ============================================================================
-- 6. ENSURE COMMENTS ARE PUBLICLY VIEWABLE
-- ============================================================================

DROP POLICY IF EXISTS "Comments are viewable by everyone" ON public.comments;

CREATE POLICY "Comments are viewable by everyone"
    ON public.comments FOR SELECT
    USING (is_deleted = false);

-- ============================================================================
-- 7. ADD POLICY FOR ANONYMOUS ACCESS TO PUBLIC DATA
-- ============================================================================

-- Create a function to check if user is authenticated (returns true even for anon)
CREATE OR REPLACE FUNCTION is_authenticated_or_anon()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN true; -- Allow all access for public SELECT policies
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- 8. VERIFY COUNTS ARE CORRECT
-- ============================================================================

-- Recalculate posts_count for all users
UPDATE public.users u
SET posts_count = (
    SELECT COUNT(*) FROM public.posts p 
    WHERE p.user_id = u.id 
    AND p.is_published = true 
    AND p.is_deleted = false
);

-- Recalculate followers_count for all users
UPDATE public.users u
SET followers_count = (
    SELECT COUNT(*) FROM public.user_follows f 
    WHERE f.following_id = u.id
);

-- Recalculate following_count for all users
UPDATE public.users u
SET following_count = (
    SELECT COUNT(*) FROM public.user_follows f 
    WHERE f.follower_id = u.id
);

-- Recalculate likes_count for all posts
UPDATE public.posts p
SET likes_count = (
    SELECT COUNT(*) FROM public.post_likes l 
    WHERE l.post_id = p.id
);

-- Recalculate comments_count for all posts
UPDATE public.posts p
SET comments_count = (
    SELECT COUNT(*) FROM public.comments c 
    WHERE c.post_id = p.id
    AND c.is_deleted = false
);

-- Recalculate saves_count for all posts
UPDATE public.posts p
SET saves_count = (
    SELECT COUNT(*) FROM public.post_saves s 
    WHERE s.post_id = p.id
);

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

SELECT 'All RLS policies fixed and counts recalculated!' as message;
