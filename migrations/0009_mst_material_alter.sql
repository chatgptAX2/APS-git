-- ============================================================
-- mst_material 컬럼 보완 (MariaDB mat_master 전체 컬럼 동기화)
-- 0008에서 aps_material 기준으로 생성된 테이블에
-- MariaDB mat_master의 누락 컬럼 추가
-- 생성일: 2026-09-22
-- ============================================================

-- ① 기존 컬럼명 정합 맞추기
--   material_name  → description 역할 (mat_master.description)
--   material_code  → mat_code 역할 (mat_master.mat_code)
--   packing_type   → pack_code 역할 (mat_master.pack_code)
--   (컬럼명 변경은 SQLite 미지원 → 신규 컬럼 추가 후 동기화 시 매핑)

-- ② 누락된 MariaDB mat_master 컬럼 추가
ALTER TABLE mst_material ADD COLUMN plant          TEXT;          -- 플랜트 코드 (예: P100)
ALTER TABLE mst_material ADD COLUMN base_unit      TEXT;          -- 기본단위 (KG, R, EA 등)
ALTER TABLE mst_material ADD COLUMN item_group     TEXT;          -- 품목그룹 (FERT=제품, HALB=반제품)
ALTER TABLE mst_material ADD COLUMN item_type_name TEXT;          -- 품목유형명 (제품, 반제품)
ALTER TABLE mst_material ADD COLUMN conv_kg        REAL;          -- KG 환산계수
ALTER TABLE mst_material ADD COLUMN conv_r         REAL;          -- R(롤) 환산계수
ALTER TABLE mst_material ADD COLUMN conv_ton       REAL;          -- TON 환산계수
ALTER TABLE mst_material ADD COLUMN conv_sok       REAL;          -- 속 환산계수
ALTER TABLE mst_material ADD COLUMN conv_ea        REAL;          -- EA 환산계수
ALTER TABLE mst_material ADD COLUMN paper_type_code TEXT;         -- 지종코드 (앞 3자리, 예: S11, ST1)
ALTER TABLE mst_material ADD COLUMN paper_type_name TEXT;         -- 지종명 (예: SC Manila, FT PACK)
ALTER TABLE mst_material ADD COLUMN prod_type      TEXT;          -- 생산유형 (Roll, Sheet-속, Sheet-벌크)

-- ③ 추가 인덱스
CREATE INDEX IF NOT EXISTS idx_mst_material_plant      ON mst_material(plant);
CREATE INDEX IF NOT EXISTS idx_mst_material_paper_type ON mst_material(paper_type_code);
CREATE INDEX IF NOT EXISTS idx_mst_material_prod_type  ON mst_material(prod_type);
