-- ============================================================
-- 판매오더 (MariaDB sales_order → D1 동기화 캐시)
-- SAP RFC로 수신한 판매오더를 D1에 캐시하여
-- aps_exc_rules, mst_material 등과 직접 조인 가능
-- 생성일: 2026-09-22
-- ============================================================
CREATE TABLE IF NOT EXISTS sales_order (
  order_id        INTEGER  PRIMARY KEY AUTOINCREMENT,
  sap_order_no    TEXT     NOT NULL,                  -- SAP 판매오더번호
  sap_item_no     TEXT     NOT NULL,                  -- SAP 품목번호
  order_type      TEXT     DEFAULT '내수',             -- 오더유형 (mst_order_type.order_type 참조)
  customer_code   TEXT,                               -- 판매처코드 (mst_customer.customer_code 참조)
  customer_name   TEXT,                               -- 판매처명 (비정규화 캐시)
  mat_code        TEXT,                               -- 자재코드 (mst_material.material_code 참조)
  description     TEXT,                               -- 자재내역 (비정규화 캐시)
  machine_no      TEXT,                               -- 호기 번호 (1/2/3)
  basis_weight    REAL,                               -- 평량 (g/m²)
  paper_width     INTEGER,                            -- 지폭 (mm)
  order_qty_kg    REAL,                               -- 오더수량 KG
  order_qty_ton   REAL,                               -- 오더수량 Ton
  order_qty_r     INTEGER,                            -- 오더수량 R(롤)
  order_qty_sok   INTEGER,                            -- 오더수량 SOK(속)
  unit            TEXT,                               -- 기본단위 (KG, R, EA 등)
  unit_price      REAL,                               -- 단가
  currency        TEXT     DEFAULT 'KRW',             -- 통화
  due_date        TEXT,                               -- 납기일 (YYYY-MM-DD)
  order_date      TEXT,                               -- 오더일 (YYYY-MM-DD)
  created_by      TEXT,                               -- 생성자 (SAP 사용자 ID)
  plant           TEXT     DEFAULT 'P100',            -- 플랜트 코드
  prod_type       TEXT,                               -- 제품유형 (Roll / Sheet-속 / Sheet-벌크)
  pack_code       TEXT,                               -- 포장코드 (A/B/NULL)
  status          TEXT     DEFAULT 'OPEN',            -- 상태 (OPEN / CONFIRMED / EXCLUDED)
  is_excluded     INTEGER  DEFAULT 0,                 -- 제외여부 (0=포함, 1=제외)
  exclude_reason  TEXT,                               -- 제외사유
  synced_at       DATETIME,                           -- Spring→D1 마지막 동기화일시
  created_at      DATETIME DEFAULT (DATETIME('now', 'localtime')),
  updated_at      DATETIME DEFAULT (DATETIME('now', 'localtime')),
  UNIQUE (sap_order_no, sap_item_no)
);

CREATE INDEX IF NOT EXISTS idx_sales_order_sap_no    ON sales_order(sap_order_no);
CREATE INDEX IF NOT EXISTS idx_sales_order_due_date  ON sales_order(due_date);
CREATE INDEX IF NOT EXISTS idx_sales_order_mat_code  ON sales_order(mat_code);
CREATE INDEX IF NOT EXISTS idx_sales_order_machine   ON sales_order(machine_no);
CREATE INDEX IF NOT EXISTS idx_sales_order_status    ON sales_order(status);
CREATE INDEX IF NOT EXISTS idx_sales_order_customer  ON sales_order(customer_code);
CREATE INDEX IF NOT EXISTS idx_sales_order_type      ON sales_order(order_type);
