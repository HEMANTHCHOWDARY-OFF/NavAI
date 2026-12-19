-- NavAI Roadmap System & Graph Schema Migration
-- Idempotent migration supporting both legacy module/topic/subtopic and graph nodes (topic, subtopic, group, label).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Canonical Library Templates
CREATE TABLE IF NOT EXISTS public.roadmap_templates (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  short_title TEXT,
  description TEXT DEFAULT '',
  difficulty TEXT DEFAULT 'beginner' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  estimated_hours NUMERIC DEFAULT 0,
  tags JSONB DEFAULT '[]'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  modules_json JSONB DEFAULT '[]'::jsonb,
  related JSONB DEFAULT '[]'::jsonb,
  faq JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. User Personal Roadmaps
CREATE TABLE IF NOT EXISTS public.user_roadmaps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_template_id TEXT,
  source_template_version INTEGER DEFAULT 1,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  goal TEXT,
  level TEXT DEFAULT 'beginner',
  weekly_hours INTEGER,
  target_deadline DATE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  version INTEGER NOT NULL DEFAULT 1,
  graph_version INTEGER NOT NULL DEFAULT 2,
  related JSONB DEFAULT '[]'::jsonb,
  faq JSONB DEFAULT '[]'::jsonb,
  last_opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.user_roadmaps ADD COLUMN IF NOT EXISTS graph_version INTEGER NOT NULL DEFAULT 2;
ALTER TABLE public.user_roadmaps ADD COLUMN IF NOT EXISTS related JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.user_roadmaps ADD COLUMN IF NOT EXISTS faq JSONB DEFAULT '[]'::jsonb;

-- 3. Roadmap Nodes / Items (supports legacy 'module' + graph 'topic' | 'subtopic' | 'group' | 'label')
CREATE TABLE IF NOT EXISTS public.roadmap_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  roadmap_id UUID NOT NULL REFERENCES public.user_roadmaps(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.roadmap_items(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('module', 'topic', 'subtopic', 'group', 'label')),
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  difficulty TEXT NOT NULL DEFAULT 'beginner' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  estimated_hours NUMERIC NOT NULL DEFAULT 0,
  resources JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'learning', 'done', 'skipped')),
  order_index INTEGER NOT NULL DEFAULT 0,
  branch_side TEXT CHECK (branch_side IS NULL OR branch_side IN ('left', 'right', 'center')),
  branch_label TEXT,
  badge TEXT CHECK (badge IS NULL OR badge IN ('recommended', 'alternative', 'learn_anytime')),
  source_template_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.roadmap_items ADD COLUMN IF NOT EXISTS badge TEXT;
ALTER TABLE public.roadmap_items DROP CONSTRAINT IF EXISTS roadmap_items_item_type_check;
ALTER TABLE public.roadmap_items ADD CONSTRAINT roadmap_items_item_type_check
  CHECK (item_type IN ('module', 'topic', 'subtopic', 'group', 'label'));
ALTER TABLE public.roadmap_items DROP CONSTRAINT IF EXISTS roadmap_items_branch_side_check;
ALTER TABLE public.roadmap_items ADD CONSTRAINT roadmap_items_branch_side_check
  CHECK (branch_side IS NULL OR branch_side IN ('left', 'right', 'center'));
ALTER TABLE public.roadmap_items DROP CONSTRAINT IF EXISTS roadmap_items_badge_check;
ALTER TABLE public.roadmap_items ADD CONSTRAINT roadmap_items_badge_check
  CHECK (badge IS NULL OR badge IN ('recommended', 'alternative', 'learn_anytime'));

-- 4. Legacy LocalStorage Migration Ledger
CREATE TABLE IF NOT EXISTS public.roadmap_migrations (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  source_key TEXT NOT NULL,
  imported_roadmap_id UUID REFERENCES public.user_roadmaps(id) ON DELETE SET NULL,
  migrated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_roadmaps_user_opened ON public.user_roadmaps (user_id, last_opened_at DESC);
CREATE INDEX IF NOT EXISTS idx_roadmap_items_roadmap ON public.roadmap_items (roadmap_id, order_index);
CREATE INDEX IF NOT EXISTS idx_roadmap_items_parent ON public.roadmap_items (parent_id);

-- RLS
ALTER TABLE public.roadmap_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roadmap_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roadmap_migrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "roadmap_templates_public_read" ON public.roadmap_templates;
CREATE POLICY "roadmap_templates_public_read" ON public.roadmap_templates
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "user_roadmaps_owner_all" ON public.user_roadmaps;
CREATE POLICY "user_roadmaps_owner_all" ON public.user_roadmaps
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "roadmap_items_owner_all" ON public.roadmap_items;
CREATE POLICY "roadmap_items_owner_all" ON public.roadmap_items
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "roadmap_migrations_owner_all" ON public.roadmap_migrations;
CREATE POLICY "roadmap_migrations_owner_all" ON public.roadmap_migrations
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Optimistic-concurrency version bump RPC
CREATE OR REPLACE FUNCTION public.bump_roadmap_version(
  p_roadmap_id UUID,
  p_expected_version INTEGER DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_current INTEGER;
  v_next INTEGER;
BEGIN
  SELECT version INTO v_current
  FROM public.user_roadmaps
  WHERE id = p_roadmap_id AND user_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'not_found', true);
  END IF;

  IF p_expected_version IS NOT NULL AND v_current <> p_expected_version THEN
    RETURN jsonb_build_object('ok', false, 'conflict', true, 'current_version', v_current);
  END IF;

  v_next := v_current + 1;
  UPDATE public.user_roadmaps
  SET version = v_next, updated_at = NOW()
  WHERE id = p_roadmap_id AND user_id = auth.uid();

  RETURN jsonb_build_object('ok', true, 'conflict', false, 'version', v_next);
END;
$$;
