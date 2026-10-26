-- ============================================================
-- mst_order_type: combo_group 컬럼 추가
-- 같은 combo_group 끼리만 조합 가능
-- combo_group = 'milrol' 인 경우 milrolLen(밀롤적치용 길이) 사용
-- ============================================================
ALTER TABLE mst_order_type ADD COLUMN combo_group TEXT NOT NULL DEFAULT 'normal';

-- 기본값 세팅
-- milrol: ZPLM, ZPOM (밀롤창고 적치 — 단독 또는 둘만 조합 가능)
-- normal: ZPLN, ZPOR (제지 납기확정 — 혼합 조합 가능)
-- export: ZEOM, ZEOR (수출 — 혼합 조합 가능)
UPDATE mst_order_type SET combo_group = 'milrol' WHERE order_type IN ('ZPLM', 'ZPOM');
UPDATE mst_order_type SET combo_group = 'normal' WHERE order_type IN ('ZPLN', 'ZPOR');
UPDATE mst_order_type SET combo_group = 'export' WHERE order_type IN ('ZEOM', 'ZEOR');
