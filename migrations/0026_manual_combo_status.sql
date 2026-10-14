-- ============================================================
-- 0026_manual_combo_status.sql
-- aps_manual_combo_sessions 에 status 컬럼 추가
-- SAVED     : 수기등록 화면에서 저장만 된 상태 (미확정)
-- CONFIRMED : 확정 완료 → 지폭조합 조회에 표시
-- confirmed_at : 확정 일시
-- ============================================================

ALTER TABLE aps_manual_combo_sessions ADD COLUMN status TEXT DEFAULT 'CONFIRMED';
ALTER TABLE aps_manual_combo_sessions ADD COLUMN confirmed_at DATETIME DEFAULT NULL;

-- 기존 데이터는 모두 CONFIRMED(이미 확정된 것으로 간주)
UPDATE aps_manual_combo_sessions SET status = 'CONFIRMED', confirmed_at = created_at WHERE status IS NULL OR status = 'CONFIRMED';

CREATE INDEX IF NOT EXISTS idx_mcs_status ON aps_manual_combo_sessions(status);
