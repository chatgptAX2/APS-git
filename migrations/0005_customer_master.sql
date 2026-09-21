-- ============================================================
-- 거래처 마스터 (mst_customer)
-- RFC 연동으로 데이터 적재 예정 — 초기에는 빈 테이블
-- 데이터 없으면 UI에 목록 미표시 (검색 드롭다운 열리지 않음)
-- ============================================================
CREATE TABLE IF NOT EXISTS mst_customer (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_code   TEXT    NOT NULL UNIQUE,  -- 거래처코드 (SAP 기준)
  customer_name   TEXT    NOT NULL,         -- 거래처명 (한국어)
  customer_name_en TEXT,                   -- 거래처명 (영문) — null 허용
  customer_group  TEXT,                    -- 거래처 그룹 (선택)
  use_yn          TEXT    NOT NULL DEFAULT 'Y',
  sort_order      INTEGER NOT NULL DEFAULT 0,
  created_at      DATETIME DEFAULT (datetime('now')),
  updated_at      DATETIME DEFAULT (datetime('now'))
);

-- 인덱스
CREATE INDEX IF NOT EXISTS idx_mst_customer_code    ON mst_customer(customer_code);
CREATE INDEX IF NOT EXISTS idx_mst_customer_name    ON mst_customer(customer_name);
CREATE INDEX IF NOT EXISTS idx_mst_customer_use     ON mst_customer(use_yn);
