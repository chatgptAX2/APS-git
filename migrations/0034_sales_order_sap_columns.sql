-- ============================================================
-- sales_order: SAP RFC(ZSDAPS_001) 수신 필드 중 누락되어 있던 21개 컬럼 추가
--   기준 문서: 깨끗한나라 APS 판매오더 전송 RFC Interface 정의서_V2 / 8월 판매오더_내수.xlsx
--   컬럼명 = SAP 필드명(소문자). 기존 32개 컬럼은 변경하지 않음.
--   (영업처주소는 사용하지 않기로 하여 제외)
-- 값 채우기는 0035_sales_order_sap_backfill.sql 에서 수행
-- ============================================================
ALTER TABLE sales_order ADD COLUMN bmeng     REAL;   -- BMENG     확정 수량
ALTER TABLE sales_order ADD COLUMN kursk     REAL;   -- KURSK     가격결정에 사용하는 환율
ALTER TABLE sales_order ADD COLUMN lgort     TEXT;   -- LGORT     저장 위치 (CHAR 4)
ALTER TABLE sales_order ADD COLUMN lifsk     TEXT;   -- LIFSK     납품보류(문서헤더) (CHAR 2)
ALTER TABLE sales_order ADD COLUMN kmein     TEXT;   -- KMEIN     조건단위 (UNIT 3)
ALTER TABLE sales_order ADD COLUMN vstel     TEXT;   -- VSTEL     출하 지점/입고 지점 (CHAR 4)
ALTER TABLE sales_order ADD COLUMN vtweg     TEXT;   -- VTWEG     유통 경로 (CHAR 2)
ALTER TABLE sales_order ADD COLUMN netwr     REAL;   -- NETWR     문서통화의 판매오더정가
ALTER TABLE sales_order ADD COLUMN netwr_ap  REAL;   -- NETWR_AP  문서통화에서의 오더품목의 정가
ALTER TABLE sales_order ADD COLUMN spart     TEXT;   -- SPART     제품군 (CHAR 2)
ALTER TABLE sales_order ADD COLUMN lfsta     TEXT;   -- LFSTA     납품상태 (CHAR 1)
ALTER TABLE sales_order ADD COLUMN lfsta_bez TEXT;   -- LFSTA_BEZ 납품상태 내역 (CHAR 20)
ALTER TABLE sales_order ADD COLUMN vkbur     TEXT;   -- VKBUR     사업장 (CHAR 4)
ALTER TABLE sales_order ADD COLUMN vkorg     TEXT;   -- VKORG     판매 조직 (CHAR 4)
ALTER TABLE sales_order ADD COLUMN vrkme     TEXT;   -- VRKME     판매 단위 (UNIT 3)
ALTER TABLE sales_order ADD COLUMN wadat     TEXT;   -- WADAT     GI일자(출고일) YYYY-MM-DD
ALTER TABLE sales_order ADD COLUMN awahr     TEXT;   -- AWAHR     판매확률 (NUMC 3)
ALTER TABLE sales_order ADD COLUMN vbtyp     TEXT;   -- VBTYP     SD 문서범주 (CHAR 1)
ALTER TABLE sales_order ADD COLUMN erdat     TEXT;   -- ERDAT     SAP 생성일 YYYY-MM-DD
ALTER TABLE sales_order ADD COLUMN erzet     TEXT;   -- ERZET     SAP 입력 시간 HH:MM:SS
ALTER TABLE sales_order ADD COLUMN zzremark  TEXT;   -- ZZREMARK  Remark (CHAR 40)
