-- ============================================================
-- 0024_manual_combo.sql
-- 지폭조합 수기등록 테이블
-- aps_manual_combo_sessions : 수기조합 헤더 (YYMMDDNN 채번)
-- aps_manual_combo_details  : 수기조합 오더 디테일
-- ============================================================

-- ① 수기조합 헤더 테이블
CREATE TABLE IF NOT EXISTS aps_manual_combo_sessions (
  id             INTEGER  PRIMARY KEY AUTOINCREMENT,
  combo_no       TEXT     NOT NULL UNIQUE,          -- YYMMDDNN 형식 (예: 26101301)
  machine_no     TEXT     DEFAULT '',               -- 호기
  basis_weight   REAL     DEFAULT 0,                -- 평량
  plant          TEXT     DEFAULT '',               -- 플랜트
  pok_count      INTEGER  DEFAULT 0,                -- 폭 수
  jumbo_width    INTEGER  DEFAULT 0,                -- 합계 지폭 (mm)
  widths         TEXT     DEFAULT '[]',             -- 지폭 배열 JSON
  total_ton      REAL     DEFAULT 0,                -- 합계 수량(TON)
  loss_rate      REAL     DEFAULT 0,                -- Loss율
  order_count    INTEGER  DEFAULT 0,                -- 오더 수
  note           TEXT     DEFAULT '',               -- 메모
  operator       TEXT     DEFAULT '사용자',
  created_at     DATETIME DEFAULT (datetime('now')),
  updated_at     DATETIME DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_mcs_combo_no   ON aps_manual_combo_sessions(combo_no);
CREATE INDEX IF NOT EXISTS idx_mcs_machine     ON aps_manual_combo_sessions(machine_no);
CREATE INDEX IF NOT EXISTS idx_mcs_created     ON aps_manual_combo_sessions(created_at);

-- ② 수기조합 오더 디테일 테이블
CREATE TABLE IF NOT EXISTS aps_manual_combo_details (
  id             INTEGER  PRIMARY KEY AUTOINCREMENT,
  combo_no       TEXT     NOT NULL,                 -- FK → aps_manual_combo_sessions.combo_no
  seq_no         INTEGER  DEFAULT 0,                -- 순번
  order_id       INTEGER  DEFAULT 0,                -- sales_order.order_id (DB PK)
  sap_order_no   TEXT     DEFAULT '',               -- SAP 오더번호
  sap_item_no    TEXT     DEFAULT '',               -- SAP 항목번호
  machine_no     TEXT     DEFAULT '',               -- 호기
  paper_type_code TEXT    DEFAULT '',               -- 지종코드
  basis_weight   REAL     DEFAULT 0,                -- 평량
  paper_width    INTEGER  DEFAULT 0,                -- 지폭
  paper_length   INTEGER  DEFAULT 0,                -- 지장 (0=Roll)
  order_qty_ton  REAL     DEFAULT NULL,             -- 오더수량(TON)
  order_qty_r    REAL     DEFAULT NULL,             -- 오더수량(R)
  pack_code      TEXT     DEFAULT '',               -- 포장코드
  mat_code       TEXT     DEFAULT '',               -- 자재코드
  customer_name  TEXT     DEFAULT '',               -- 납품처
  double_width   INTEGER  DEFAULT 1,                -- 배폭 N (1=없음)
  created_at     DATETIME DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_mcd_combo_no    ON aps_manual_combo_details(combo_no);
CREATE INDEX IF NOT EXISTS idx_mcd_order_id    ON aps_manual_combo_details(order_id);
CREATE INDEX IF NOT EXISTS idx_mcd_sap_order   ON aps_manual_combo_details(sap_order_no, sap_item_no);
