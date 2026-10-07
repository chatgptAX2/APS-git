-- ============================================================
-- 0019_sim_session_cset.sql
-- 1) aps_exc_rule_groups 에 set_id 컬럼 추가 (세트-그룹 종속 구조)
-- 2) aps_sim_sessions 테이블 생성 (없으면 CREATE, 이미 있으면 ALTER로 컬럼 추가)
-- ============================================================

-- ① aps_exc_rule_groups 에 set_id 컬럼 추가
ALTER TABLE aps_exc_rule_groups ADD COLUMN set_id INTEGER NOT NULL DEFAULT 1;

-- 기존 그룹들은 모두 기본 세트(1)에 귀속
UPDATE aps_exc_rule_groups SET set_id = 1 WHERE set_id IS NULL OR set_id = 0;

CREATE INDEX IF NOT EXISTS idx_aps_exc_rule_groups_set
  ON aps_exc_rule_groups(set_id);

-- ② aps_sim_sessions 테이블 생성 (처음 배포이므로 CREATE)
--    constraint_set_id / constraint_set_name 포함하여 최초 생성
CREATE TABLE IF NOT EXISTS aps_sim_sessions (
  id                   INTEGER  PRIMARY KEY AUTOINCREMENT,
  sim_code             TEXT     NOT NULL UNIQUE,
  status               TEXT     NOT NULL DEFAULT 'CONFIRMED',
  plant                TEXT     DEFAULT '',
  machine_no           TEXT     DEFAULT '',
  basis_weight         REAL     DEFAULT 0,
  target_orders        INTEGER  DEFAULT 0,
  excluded_orders      INTEGER  DEFAULT 0,
  combos_total         INTEGER  DEFAULT 0,
  confirmed_combos     INTEGER  DEFAULT 0,
  sent_combos          INTEGER  DEFAULT 0,
  operator             TEXT     DEFAULT '사용자',
  constraint_set_id    INTEGER  DEFAULT 1,
  constraint_set_name  TEXT     DEFAULT '기본 제약조건',
  created_at           DATETIME DEFAULT (datetime('now')),
  confirmed_at         DATETIME,
  sent_at              DATETIME
);

CREATE INDEX IF NOT EXISTS idx_aps_sim_sessions_code
  ON aps_sim_sessions(sim_code);

CREATE INDEX IF NOT EXISTS idx_aps_sim_sessions_status
  ON aps_sim_sessions(status);

CREATE INDEX IF NOT EXISTS idx_aps_sim_sessions_cset
  ON aps_sim_sessions(constraint_set_id);

-- ③ aps_sim_session_details 테이블 생성 (세션 상세 조합)
CREATE TABLE IF NOT EXISTS aps_sim_session_details (
  id           INTEGER  PRIMARY KEY AUTOINCREMENT,
  sim_code     TEXT     NOT NULL,
  combo_id     TEXT,
  seq_no       INTEGER  DEFAULT 0,
  machine_no   TEXT     DEFAULT '',
  basis_weight REAL     DEFAULT 0,
  pok_count    INTEGER  DEFAULT 0,
  jumbo_width  INTEGER  DEFAULT 0,
  widths       TEXT     DEFAULT '[]',
  total_ton    REAL     DEFAULT 0,
  loss_rate    REAL     DEFAULT 0,
  order_count  INTEGER  DEFAULT 0,
  order_nos    TEXT     DEFAULT '[]',
  status       TEXT     DEFAULT 'CONFIRMED',
  created_at   DATETIME DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_aps_sim_details_code
  ON aps_sim_session_details(sim_code);
