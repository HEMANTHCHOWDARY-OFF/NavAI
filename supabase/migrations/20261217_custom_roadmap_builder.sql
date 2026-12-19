-- Custom Visual Roadmap Builder Migration
-- Adds freeform canvas support (`builder_mode = 'canvas'`, `canvas_edges`, `pos_x`, `pos_y`, `group_kind`)
-- while keeping all existing curated and AI roadmaps (`builder_mode = 'auto'`) untouched.

ALTER TABLE public.user_roadmaps
  ADD COLUMN IF NOT EXISTS builder_mode TEXT NOT NULL DEFAULT 'auto';

ALTER TABLE public.user_roadmaps
  DROP CONSTRAINT IF EXISTS user_roadmaps_builder_mode_check;

ALTER TABLE public.user_roadmaps
  ADD CONSTRAINT user_roadmaps_builder_mode_check
  CHECK (builder_mode IN ('auto', 'canvas'));

ALTER TABLE public.user_roadmaps
  ADD COLUMN IF NOT EXISTS canvas_edges JSONB NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.roadmap_items
  ADD COLUMN IF NOT EXISTS pos_x NUMERIC,
  ADD COLUMN IF NOT EXISTS pos_y NUMERIC,
  ADD COLUMN IF NOT EXISTS group_kind TEXT;

ALTER TABLE public.roadmap_items
  DROP CONSTRAINT IF EXISTS roadmap_items_group_kind_check;

ALTER TABLE public.roadmap_items
  ADD CONSTRAINT roadmap_items_group_kind_check
  CHECK (group_kind IS NULL OR group_kind IN ('topics', 'practice'));
