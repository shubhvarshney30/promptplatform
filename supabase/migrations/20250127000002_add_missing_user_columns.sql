-- ============================================================================
-- Migration: Add missing columns to users table
-- Description: Ensures all required columns exist in users table
-- Run this in your Supabase SQL Editor
-- ============================================================================

-- Add website_url if not exists
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'website_url'
    ) THEN
        ALTER TABLE public.users ADD COLUMN website_url TEXT;
    END IF;
END $$;

-- Add twitter_handle if not exists
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'twitter_handle'
    ) THEN
        ALTER TABLE public.users ADD COLUMN twitter_handle VARCHAR(50);
    END IF;
END $$;

-- Add is_creator if not exists
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'is_creator'
    ) THEN
        ALTER TABLE public.users ADD COLUMN is_creator BOOLEAN DEFAULT false;
    END IF;
END $$;

-- Add verified_badge if not exists
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'verified_badge'
    ) THEN
        ALTER TABLE public.users ADD COLUMN verified_badge BOOLEAN DEFAULT false;
    END IF;
END $$;

-- Add bio if not exists
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'bio'
    ) THEN
        ALTER TABLE public.users ADD COLUMN bio TEXT;
    END IF;
END $$;

-- Add is_active if not exists
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'is_active'
    ) THEN
        ALTER TABLE public.users ADD COLUMN is_active BOOLEAN DEFAULT true;
    END IF;
END $$;

-- Set all NULL is_active to TRUE
UPDATE public.users SET is_active = true WHERE is_active IS NULL;

-- Add posts_count if not exists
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

-- Add followers_count if not exists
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

-- Add following_count if not exists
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

-- ============================================================================
-- FIX RLS POLICIES
-- ============================================================================

-- Drop and recreate users RLS policy
DROP POLICY IF EXISTS "Users are viewable by everyone" ON public.users;
CREATE POLICY "Users are viewable by everyone"
    ON public.users FOR SELECT
    USING (is_active IS NOT FALSE);

-- ============================================================================
-- RECALCULATE COUNTS
-- ============================================================================

-- Update posts_count
UPDATE public.users u
SET posts_count = (
    SELECT COUNT(*) FROM public.posts p 
    WHERE p.user_id = u.id 
    AND p.is_published = true 
    AND p.is_deleted = false
);

-- Update followers_count
UPDATE public.users u
SET followers_count = (
    SELECT COUNT(*) FROM public.user_follows f 
    WHERE f.following_id = u.id
);

-- Update following_count
UPDATE public.users u
SET following_count = (
    SELECT COUNT(*) FROM public.user_follows f 
    WHERE f.follower_id = u.id
);

SELECT 'All columns added and RLS fixed!' as message;
