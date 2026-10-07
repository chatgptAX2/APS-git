-- ============================================================
-- 0019_sim_session_cset.sql
-- 1) aps_exc_rule_groups 에 set_id 컬럼 추가 (세트-그룹 종속 구조)
-- 2) aps_sim_sessions 에 constraint_set_id / constraint_set_name 추가
-- ============================================================

-- ① aps_exc_rule_groups 에 set_id 컬럼 추가
--    NULL / 0 → 기본 세트(id=1) 와 동일하게 취급
ALTER TABLE aps_exc_rule_groups ADD COLUMN set_id INTEGER NOT NULL DEFAULT 1;

-- 기존 그룹들은 모두 기본 세트(1)에 귀속
UPDATE aps_exc_rule_groups SET set_id = 1 WHERE set_id IS NULL OR set_id = 0;

CREATE INDEX IF NOT EXISTS idx_aps_exc_rule_groups_set
  ON aps_exc_rule_groups(set_id);

-- ② aps_sim_sessions 에 constraint_set_id / constraint_set_name 추가
--    (세트가 이후 삭제되어도 이력에서 세트명 확인 가능하도록 name 스냅샷 저장)
ALTER TABLE aps_sim_sessions ADD COLUMN constraint_set_id   INTEGER DEFAULT 1;
ALTER TABLE aps_sim_sessions ADD COLUMN constraint_set_name TEXT    DEFAULT '기본 제약조건';

-- 기존 세션 데이터는 기본 세트(id=1)로 마이그레이션
UPDATE aps_sim_sessions
   SET constraint_set_id   = 1,
       constraint_set_name = '기본 제약조건'
 WHERE constraint_set_id IS NULL;

CREATE INDEX IF NOT EXISTS idx_aps_sim_sessions_cset
  ON aps_sim_sessions(constraint_set_id);
