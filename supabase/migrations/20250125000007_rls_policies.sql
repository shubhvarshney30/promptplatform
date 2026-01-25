-- ============================================================================
-- Migration: 007_rls_policies
-- Description: Enable Row Level Security and create policies
-- ============================================================================

-- ============================================================================
-- ENABLE RLS ON ALL TABLES
-- ============================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_saves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_message_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_channel_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_moderators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_enhancement_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.search_queries ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- USERS POLICIES
-- ============================================================================

-- Anyone can view active users
CREATE POLICY "Users are viewable by everyone"
    ON public.users FOR SELECT
    USING (is_active = true);

-- Users can insert their own profile (triggered by auth)
CREATE POLICY "Users can insert own profile"
    ON public.users FOR INSERT
    WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
    ON public.users FOR UPDATE
    USING (auth.uid() = id);

-- ============================================================================
-- USER PREFERENCES POLICIES
-- ============================================================================

-- Users can view their own preferences
CREATE POLICY "Users can view own preferences"
    ON public.user_preferences FOR SELECT
    USING (auth.uid() = user_id);

-- Users can insert their own preferences
CREATE POLICY "Users can insert own preferences"
    ON public.user_preferences FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can update their own preferences
CREATE POLICY "Users can update own preferences"
    ON public.user_preferences FOR UPDATE
    USING (auth.uid() = user_id);

-- ============================================================================
-- POSTS POLICIES
-- ============================================================================

-- Anyone can view published posts
CREATE POLICY "Published posts are viewable by everyone"
    ON public.posts FOR SELECT
    USING (is_published = true AND is_deleted = false);

-- Users can view their own unpublished posts
CREATE POLICY "Users can view own posts"
    ON public.posts FOR SELECT
    USING (auth.uid() = user_id);

-- Users can create posts
CREATE POLICY "Users can create posts"
    ON public.posts FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can update their own posts
CREATE POLICY "Users can update own posts"
    ON public.posts FOR UPDATE
    USING (auth.uid() = user_id);

-- Users can delete their own posts
CREATE POLICY "Users can delete own posts"
    ON public.posts FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================================================
-- POST DRAFTS POLICIES
-- ============================================================================

-- Users can only access their own drafts
CREATE POLICY "Users can view own drafts"
    ON public.post_drafts FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own drafts"
    ON public.post_drafts FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own drafts"
    ON public.post_drafts FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own drafts"
    ON public.post_drafts FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================================================
-- POST LIKES POLICIES
-- ============================================================================

-- Anyone can see likes on published posts
CREATE POLICY "Likes are viewable by everyone"
    ON public.post_likes FOR SELECT
    USING (true);

-- Authenticated users can like posts
CREATE POLICY "Authenticated users can like"
    ON public.post_likes FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can remove their own likes
CREATE POLICY "Users can remove own likes"
    ON public.post_likes FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================================================
-- POST SAVES POLICIES
-- ============================================================================

-- Users can only see their own saves
CREATE POLICY "Users can view own saves"
    ON public.post_saves FOR SELECT
    USING (auth.uid() = user_id);

-- Authenticated users can save posts
CREATE POLICY "Authenticated users can save"
    ON public.post_saves FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can remove their own saves
CREATE POLICY "Users can remove own saves"
    ON public.post_saves FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================================================
-- POST VIEWS POLICIES
-- ============================================================================

-- Anyone can insert views (including anonymous)
CREATE POLICY "Anyone can log views"
    ON public.post_views FOR INSERT
    WITH CHECK (true);

-- Only admins can view analytics (placeholder for future)
CREATE POLICY "Views are restricted"
    ON public.post_views FOR SELECT
    USING (auth.uid() = user_id OR user_id IS NULL);

-- ============================================================================
-- COMMENTS POLICIES
-- ============================================================================

-- Anyone can view non-deleted comments
CREATE POLICY "Comments are viewable by everyone"
    ON public.comments FOR SELECT
    USING (is_deleted = false);

-- Authenticated users can create comments
CREATE POLICY "Authenticated users can comment"
    ON public.comments FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can update their own comments
CREATE POLICY "Users can update own comments"
    ON public.comments FOR UPDATE
    USING (auth.uid() = user_id);

-- Users can delete their own comments
CREATE POLICY "Users can delete own comments"
    ON public.comments FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================================================
-- USER FOLLOWS POLICIES
-- ============================================================================

-- Anyone can see follow relationships
CREATE POLICY "Follows are viewable by everyone"
    ON public.user_follows FOR SELECT
    USING (true);

-- Authenticated users can follow others
CREATE POLICY "Authenticated users can follow"
    ON public.user_follows FOR INSERT
    WITH CHECK (auth.uid() = follower_id);

-- Users can unfollow (delete their follows)
CREATE POLICY "Users can unfollow"
    ON public.user_follows FOR DELETE
    USING (auth.uid() = follower_id);

-- ============================================================================
-- NOTIFICATIONS POLICIES
-- ============================================================================

-- Users can only see their own notifications
CREATE POLICY "Users can view own notifications"
    ON public.notifications FOR SELECT
    USING (auth.uid() = recipient_id);

-- System can create notifications (via triggers)
CREATE POLICY "System can create notifications"
    ON public.notifications FOR INSERT
    WITH CHECK (true);

-- Users can update (mark read) their own notifications
CREATE POLICY "Users can update own notifications"
    ON public.notifications FOR UPDATE
    USING (auth.uid() = recipient_id);

-- Users can delete their own notifications
CREATE POLICY "Users can delete own notifications"
    ON public.notifications FOR DELETE
    USING (auth.uid() = recipient_id);

-- ============================================================================
-- NOTIFICATION PREFERENCES POLICIES
-- ============================================================================

CREATE POLICY "Users can view own notification preferences"
    ON public.notification_preferences FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own notification preferences"
    ON public.notification_preferences FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notification preferences"
    ON public.notification_preferences FOR UPDATE
    USING (auth.uid() = user_id);

-- ============================================================================
-- COMMUNITY CHANNELS POLICIES
-- ============================================================================

-- Anyone can view active channels
CREATE POLICY "Channels are viewable by everyone"
    ON public.community_channels FOR SELECT
    USING (is_active = true);

-- ============================================================================
-- COMMUNITY MESSAGES POLICIES
-- ============================================================================

-- Anyone can view non-deleted messages
CREATE POLICY "Messages are viewable by everyone"
    ON public.community_messages FOR SELECT
    USING (is_deleted = false);

-- Authenticated users can send messages
CREATE POLICY "Authenticated users can send messages"
    ON public.community_messages FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can update their own messages
CREATE POLICY "Users can update own messages"
    ON public.community_messages FOR UPDATE
    USING (auth.uid() = user_id);

-- Users can delete their own messages
CREATE POLICY "Users can delete own messages"
    ON public.community_messages FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================================================
-- COMMUNITY MESSAGE LIKES POLICIES
-- ============================================================================

CREATE POLICY "Message likes are viewable by everyone"
    ON public.community_message_likes FOR SELECT
    USING (true);

CREATE POLICY "Authenticated users can like messages"
    ON public.community_message_likes FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike messages"
    ON public.community_message_likes FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================================================
-- COMMUNITY CHANNEL MEMBERS POLICIES
-- ============================================================================

CREATE POLICY "Channel members are viewable by everyone"
    ON public.community_channel_members FOR SELECT
    USING (true);

CREATE POLICY "Authenticated users can join channels"
    ON public.community_channel_members FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own membership"
    ON public.community_channel_members FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can leave channels"
    ON public.community_channel_members FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================================================
-- COMMUNITY MODERATORS POLICIES
-- ============================================================================

CREATE POLICY "Moderators are viewable by everyone"
    ON public.community_moderators FOR SELECT
    USING (true);

-- ============================================================================
-- AI ENHANCEMENT LOGS POLICIES
-- ============================================================================

CREATE POLICY "Users can view own enhancement logs"
    ON public.ai_enhancement_logs FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create enhancement logs"
    ON public.ai_enhancement_logs FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- USER RATE LIMITS POLICIES
-- ============================================================================

CREATE POLICY "Users can view own rate limits"
    ON public.user_rate_limits FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "System can manage rate limits"
    ON public.user_rate_limits FOR ALL
    USING (true);

-- ============================================================================
-- SEARCH QUERIES POLICIES
-- ============================================================================

CREATE POLICY "Anyone can log searches"
    ON public.search_queries FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Users can view own searches"
    ON public.search_queries FOR SELECT
    USING (auth.uid() = user_id OR user_id IS NULL);
