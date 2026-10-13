-- ============================================================
-- 판매오더 지관 인치 컬럼 추가
-- SAP RFC 호출 시 수신할 지관 인치 정보 (3 / 6 / 12인치)
-- NULL 시 Roll 오더 길이 계산에서 12인치 기본값 적용
-- 생성일: 2026-10-13
-- ============================================================
ALTER TABLE sales_order ADD COLUMN core_inch INTEGER DEFAULT NULL;

-- 인덱스 추가: Roll 오더 조회 시 인치별 필터링 최적화
CREATE INDEX IF NOT EXISTS idx_sales_order_core_inch ON sales_order(core_inch);
