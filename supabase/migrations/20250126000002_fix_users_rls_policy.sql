-- ============================================================================
-- Migration: Fix users RLS policy to allow NULL is_active values
-- Description: Updates the RLS policy to show users where is_active is NULL or TRUE
-- Run this in your Supabase SQL Editor
-- ============================================================================

-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Users are viewable by everyone" ON public.users;

-- Create new policy that allows NULL or TRUE for is_active
CREATE POLICY "Users are viewable by everyone"
    ON public.users FOR SELECT
    USING (is_active IS NOT FALSE);

-- Alternative: Update all NULL is_active to TRUE
UPDATE public.users SET is_active = true WHERE is_active IS NULL;

-- Success message
SELECT 'RLS policy fixed! Users with NULL or TRUE is_active are now viewable.' as message;
