-- ============================================================================
-- Migration: Add community helper functions
-- Description: Functions for incrementing message counts
-- ============================================================================

-- Function to increment channel message count
CREATE OR REPLACE FUNCTION public.increment_channel_message_count(channel_id UUID)
RETURNS void AS $$
BEGIN
    UPDATE public.community_channels
    SET message_count = message_count + 1
    WHERE id = channel_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to increment message replies count
CREATE OR REPLACE FUNCTION public.increment_message_replies_count(message_id UUID)
RETURNS void AS $$
BEGIN
    UPDATE public.community_messages
    SET replies_count = replies_count + 1
    WHERE id = message_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.increment_channel_message_count(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.increment_message_replies_count(UUID) TO authenticated;

COMMENT ON FUNCTION public.increment_channel_message_count(UUID) IS 'Increments the message count for a community channel';
COMMENT ON FUNCTION public.increment_message_replies_count(UUID) IS 'Increments the replies count for a community message';
