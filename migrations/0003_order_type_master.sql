-- ============================================================
-- 판매오더유형 마스터 (mst_order_type)
-- ============================================================
CREATE TABLE IF NOT EXISTS mst_order_type (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  order_type  TEXT    NOT NULL UNIQUE,   -- 오더유형 코드 (예: ZPOM)
  name_ko     TEXT    NOT NULL,          -- 한국어 명칭(내역)
  category    TEXT,                      -- 분류 (밀롤창고적치 / 제지납기확정 / 수출)
  remark      TEXT,                      -- 비고 (예: 후면박판지)
  use_yn      TEXT    NOT NULL DEFAULT 'Y',
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  DATETIME DEFAULT (datetime('now'))
);

-- 인덱스
CREATE INDEX IF NOT EXISTS idx_mst_order_type_code ON mst_order_type(order_type);
CREATE INDEX IF NOT EXISTS idx_mst_order_type_use  ON mst_order_type(use_yn);

-- ============================================================
-- 기본 데이터 INSERT (이미지 기준 6개 오더유형)
-- ZPLM : 밀롤창고 적치 생산주문(SCM)   / 후면박판지
-- ZPLN : 제지 납기확정 생산주문(SCM)
-- ZPOM : 밀롤창고 적치 생산주문(영업)  / 후면박판지
-- ZPOR : 제지 납기확정 생산주문(영업)
-- ZEOM : 수출정상주문(OMS)
-- ZEOR : 수출정상주문
-- ============================================================
INSERT INTO mst_order_type (order_type, name_ko, category, remark, use_yn, sort_order) VALUES
  ('ZPLM', '밀롤창고 적치 생산주문(SCM)',  '밀롤창고적치', '후면박판지', 'Y', 1),
  ('ZPLN', '제지 납기확정 생산주문(SCM)',  '제지납기확정', NULL,         'Y', 2),
  ('ZPOM', '밀롤창고 적치 생산주문(영업)', '밀롤창고적치', '후면박판지', 'Y', 3),
  ('ZPOR', '제지 납기확정 생산주문(영업)', '제지납기확정', NULL,         'Y', 4),
  ('ZEOM', '수출정상주문(OMS)',            '수출',         NULL,         'Y', 5),
  ('ZEOR', '수출정상주문',                 '수출',         NULL,         'Y', 6)
ON CONFLICT(order_type) DO NOTHING;
