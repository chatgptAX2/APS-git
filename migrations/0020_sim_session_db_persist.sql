-- ============================================================
-- 0020_sim_session_db_persist.sql
-- aps_sim_sessions: unconfirmed_at, unconfirmed_by 컬럼 추가
-- aps_sim_session_details: confirmed_at, order_details(JSON) 컬럼 추가
-- ============================================================

-- aps_sim_sessions 에 취소 이력 컬럼 추가
ALTER TABLE aps_sim_sessions ADD COLUMN unconfirmed_at DATETIME;
ALTER TABLE aps_sim_sessions ADD COLUMN unconfirmed_by TEXT DEFAULT '';

-- aps_sim_session_details 에 확정일시 + 상세 오더 정보 컬럼 추가
ALTER TABLE aps_sim_session_details ADD COLUMN confirmed_at DATETIME;
ALTER TABLE aps_sim_session_details ADD COLUMN algo_tag      TEXT DEFAULT '';
ALTER TABLE aps_sim_session_details ADD COLUMN paper_type_code TEXT DEFAULT '';
ALTER TABLE aps_sim_session_details ADD COLUMN paper_length  INTEGER DEFAULT 0;
ALTER TABLE aps_sim_session_details ADD COLUMN order_details TEXT DEFAULT '[]';
ALTER TABLE aps_sim_session_details ADD COLUMN jumbo_order_no TEXT DEFAULT '';
