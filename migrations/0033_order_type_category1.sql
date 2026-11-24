-- ============================================================
-- mst_order_type: 분류 1 (내수 / 수출 구분) 컬럼 추가
--   category1 : 분류 1 = 내수 / 수출  (신규)
--   category  : 분류 2 = 기존 분류값 유지 (밀롤창고적치 / 제지납기확정 / 수출)
-- 기존 데이터 백필: 수출 계열(ZEOM, ZEOR; combo_group='export' 또는 category='수출') → '수출', 나머지 → '내수'
-- ============================================================
ALTER TABLE mst_order_type ADD COLUMN category1 TEXT NOT NULL DEFAULT '내수';
UPDATE mst_order_type SET category1 = '수출'
 WHERE combo_group = 'export' OR category = '수출' OR order_type IN ('ZEOM', 'ZEOR');
