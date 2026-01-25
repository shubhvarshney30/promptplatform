-- ============================================================================
-- Migration: 005_analytics_tables
-- Description: Create analytics tables - ai_enhancement_logs, user_rate_limits, search_queries
-- ============================================================================

-- ============================================================================
-- AI ENHANCEMENT LOGS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.ai_enhancement_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    original_prompt TEXT NOT NULL,
    enhanced_prompt TEXT,
    user_message TEXT NOT NULL,
    ai_response TEXT NOT NULL,
    ai_model VARCHAR(50),
    tokens_used INT,
    response_time_ms INT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- V2 Fields
    cost_usd DECIMAL(10,6)
);

-- AI Enhancement Logs Indexes
CREATE INDEX IF NOT EXISTS idx_ai_enhancement_user_id ON public.ai_enhancement_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_enhancement_created_at ON public.ai_enhancement_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_enhancement_model ON public.ai_enhancement_logs(ai_model);

-- ============================================================================
-- USER RATE LIMITS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_rate_limits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    feature VARCHAR(50) NOT NULL,
    request_count INT DEFAULT 0,
    window_start TIMESTAMPTZ NOT NULL,
    window_end TIMESTAMPTZ NOT NULL,
    
    UNIQUE(user_id, feature, window_start),
    
    -- Constraints
    CONSTRAINT valid_feature CHECK (
        feature IN ('ai_enhancement', 'post_creation', 'comment', 'message')
    ),
    CONSTRAINT valid_window CHECK (window_end > window_start)
);

-- User Rate Limits Indexes
CREATE INDEX IF NOT EXISTS idx_rate_limits_user_feature ON public.user_rate_limits(user_id, feature);
CREATE INDEX IF NOT EXISTS idx_rate_limits_window ON public.user_rate_limits(window_start, window_end);

-- ============================================================================
-- SEARCH QUERIES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.search_queries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    query_text TEXT NOT NULL,
    result_count INT,
    clicked_result_id UUID,
    filters JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Search Queries Indexes
CREATE INDEX IF NOT EXISTS idx_search_queries_created_at ON public.search_queries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_search_queries_query_text ON public.search_queries(query_text);
CREATE INDEX IF NOT EXISTS idx_search_queries_user ON public.search_queries(user_id) WHERE user_id IS NOT NULL;

-- ============================================================================
-- COMMENTS
-- ============================================================================
COMMENT ON TABLE public.ai_enhancement_logs IS 'Logs of AI prompt enhancement requests';
COMMENT ON TABLE public.user_rate_limits IS 'Rate limiting for features like AI enhancement';
COMMENT ON TABLE public.search_queries IS 'Logs of search queries for analytics and improvement';
