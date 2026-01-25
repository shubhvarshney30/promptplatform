-- ============================================================================
-- Migration: 008_seed_data
-- Description: Seed initial data - community channels
-- ============================================================================

-- ============================================================================
-- COMMUNITY CHANNELS SEED DATA
-- ============================================================================

INSERT INTO public.community_channels (name, slug, icon, description) VALUES
    ('ChatGPT', 'chatgpt', '💬', 'Discuss OpenAI''s ChatGPT - prompts, tips, and experiences'),
    ('Gemini', 'gemini', '✨', 'Google''s Gemini AI - multimodal discussions and use cases'),
    ('Claude', 'claude', '🤖', 'Anthropic''s Claude - conversation techniques and best practices'),
    ('Midjourney', 'midjourney', '🎨', 'AI image generation with Midjourney - prompts, styles, and art'),
    ('DALL-E', 'dalle', '🖼️', 'OpenAI''s DALL-E - image creation tips and showcase'),
    ('Stable Diffusion', 'stable-diffusion', '🌊', 'Open-source image AI - models, LoRAs, and techniques'),
    ('Leonardo AI', 'leonardo', '🦁', 'Leonardo AI for art and design - workflows and inspiration'),
    ('Flux', 'flux', '⚡', 'Flux image generation - fast, high-quality AI art'),
    ('Runway', 'runway', '🎬', 'Runway for video and creative AI - tutorials and projects'),
    ('General', 'general', '🌐', 'General AI discussions - news, trends, and community chat')
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    icon = EXCLUDED.icon,
    description = EXCLUDED.description;

-- ============================================================================
-- INTEREST CATEGORIES REFERENCE (for user_preferences.interests)
-- ============================================================================
-- Available values:
-- 'ai-art'           - AI Art & Illustration
-- 'photography'      - Photography & Realism
-- 'character-design' - Character Design
-- 'product-design'   - Product Design
-- 'marketing'        - Marketing & Copywriting
-- 'code-generation'  - Code Generation
-- 'music-audio'      - Music & Audio
-- 'video-animation'  - Video & Animation
-- '3d-architecture'  - 3D & Architecture
-- 'other'            - Other

-- ============================================================================
-- AI TOOLS REFERENCE (for posts.ai_tool and user_preferences.ai_tools)
-- ============================================================================
-- Available values:
-- 'chatgpt'          - ChatGPT (OpenAI)
-- 'midjourney'       - Midjourney
-- 'dalle'            - DALL-E (OpenAI)
-- 'stable-diffusion' - Stable Diffusion
-- 'claude'           - Claude (Anthropic)
-- 'gemini'           - Gemini (Google)
-- 'leonardo'         - Leonardo AI
-- 'runway'           - Runway
-- 'elevenlabs'       - ElevenLabs
-- 'flux'             - Flux
-- 'other'            - Other

-- ============================================================================
-- CREATE HELPER FUNCTION FOR TESTING
-- ============================================================================

-- Function to get a random user ID (useful for development/testing)
CREATE OR REPLACE FUNCTION public.get_random_user_id()
RETURNS UUID AS $$
DECLARE
    random_id UUID;
BEGIN
    SELECT id INTO random_id FROM public.users ORDER BY RANDOM() LIMIT 1;
    RETURN random_id;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION public.get_random_user_id() IS 'Helper function to get a random user ID for testing';
