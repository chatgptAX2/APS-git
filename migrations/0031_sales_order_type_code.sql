-- ============================================================
-- sales_order 테이블에 order_type_code 컬럼 추가
-- SAP 오더유형 코드 (ZPOR / ZPLN / ZPLM / ZPOM / ZEOM / ZEOR)
-- 기존 order_type 컬럼은 '내수'/'수출' 등 한국어 분류 — 그대로 유지
-- combo_group 분리 알고리즘에서 o.orderTypeCode 로 참조
-- 생성일: 2026-10-26
-- ============================================================
ALTER TABLE sales_order ADD COLUMN order_type_code TEXT DEFAULT NULL;
CREATE INDEX IF NOT EXISTS idx_sales_order_type_code ON sales_order(order_type_code);
