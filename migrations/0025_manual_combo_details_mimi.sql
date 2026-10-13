-- ============================================================
-- 0025_manual_combo_details_mimi.sql
-- aps_manual_combo_details에 mimi(미미값) 컬럼 추가
-- ============================================================
ALTER TABLE aps_manual_combo_details ADD COLUMN mimi INTEGER DEFAULT 30;
