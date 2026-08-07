-- Migration: Add sort_order to akademik_events for agenda prioritization
-- Timestamp: 20260807000000

ALTER TABLE public.akademik_events
  ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

-- Set initial sort_order based on existing tanggal order
UPDATE public.akademik_events
SET sort_order = sub.row_num
FROM (
  SELECT id, ROW_NUMBER() OVER (ORDER BY tanggal ASC, created_at ASC) AS row_num
  FROM public.akademik_events
) AS sub
WHERE public.akademik_events.id = sub.id;

-- Add index for efficient ordering
CREATE INDEX IF NOT EXISTS idx_akademik_sort_order ON public.akademik_events(sort_order);