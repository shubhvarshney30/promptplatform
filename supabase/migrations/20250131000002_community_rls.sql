-- ============================================================================
-- Migration: Community RLS policies
-- Description: Row Level Security policies for community tables
-- ============================================================================

-- Enable RLS
ALTER TABLE public.community_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_message_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_channel_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_moderators ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- COMMUNITY CHANNELS POLICIES
-- ============================================================================

-- Anyone can view active channels
CREATE POLICY "community_channels_select_active"
ON public.community_channels
FOR SELECT
USING (is_active = true);

-- ============================================================================
-- COMMUNITY MESSAGES POLICIES
-- ============================================================================

-- Anyone can view non-deleted messages
CREATE POLICY "community_messages_select_visible"
ON public.community_messages
FOR SELECT
USING (is_deleted = false);

-- Authenticated users can insert messages
CREATE POLICY "community_messages_insert_authenticated"
ON public.community_messages
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can update their own messages
CREATE POLICY "community_messages_update_own"
ON public.community_messages
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Users can delete (soft delete) their own messages
CREATE POLICY "community_messages_delete_own"
ON public.community_messages
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- ============================================================================
-- COMMUNITY MESSAGE LIKES POLICIES
-- ============================================================================

-- Anyone can view likes
CREATE POLICY "community_message_likes_select"
ON public.community_message_likes
FOR SELECT
USING (true);

-- Authenticated users can like messages
CREATE POLICY "community_message_likes_insert"
ON public.community_message_likes
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can remove their own likes
CREATE POLICY "community_message_likes_delete"
ON public.community_message_likes
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- ============================================================================
-- COMMUNITY CHANNEL MEMBERS POLICIES
-- ============================================================================

-- Anyone can view channel members
CREATE POLICY "community_channel_members_select"
ON public.community_channel_members
FOR SELECT
USING (true);

-- Authenticated users can join channels
CREATE POLICY "community_channel_members_insert"
ON public.community_channel_members
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can update their own membership (last_seen)
CREATE POLICY "community_channel_members_update"
ON public.community_channel_members
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- COMMUNITY MODERATORS POLICIES
-- ============================================================================

-- Anyone can view moderators
CREATE POLICY "community_moderators_select"
ON public.community_moderators
FOR SELECT
USING (true);
