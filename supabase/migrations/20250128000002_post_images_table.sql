-- ============================================================================
-- Migration: Add post_images table for multi-image posts
-- Description: Allows storing multiple images per post with ordering
-- ============================================================================

-- Create post_images table
CREATE TABLE IF NOT EXISTS public.post_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    thumbnail_url TEXT,
    image_width INT,
    image_height INT,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_post_images_post_id ON public.post_images(post_id);
CREATE INDEX IF NOT EXISTS idx_post_images_order ON public.post_images(post_id, display_order);

-- RLS Policies
ALTER TABLE public.post_images ENABLE ROW LEVEL SECURITY;

-- Everyone can view post images (linked to published posts)
CREATE POLICY "Post images are viewable by everyone"
    ON public.post_images FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.posts
            WHERE posts.id = post_images.post_id
            AND posts.is_published = true
            AND posts.is_deleted = false
        )
    );

-- Only post owner can insert images
CREATE POLICY "Users can insert images to their own posts"
    ON public.post_images FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.posts
            WHERE posts.id = post_images.post_id
            AND posts.user_id = auth.uid()
        )
    );

-- Only post owner can delete images
CREATE POLICY "Users can delete images from their own posts"
    ON public.post_images FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.posts
            WHERE posts.id = post_images.post_id
            AND posts.user_id = auth.uid()
        )
    );

-- Comment
COMMENT ON TABLE public.post_images IS 'Additional images for multi-image posts';
