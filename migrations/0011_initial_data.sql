-- ============================================================
-- 초기 데이터 마이그레이션
-- 1. mst_paper_type name_ko 업데이트 (MariaDB mat_master 기준)
-- 2. mst_customer 초기 데이터 삽입 (MariaDB sales_order 거래처 기준)
-- 생성일: 2026-09-22
-- ============================================================

-- ── 1. mst_paper_type name_ko 업데이트 ─────────────────────
-- MariaDB mat_master description에서 추출한 지종명 반영
UPDATE mst_paper_type SET name_ko = 'IVory',    name_en = 'IVory'       WHERE paper_type_code = 'I11';
UPDATE mst_paper_type SET name_ko = 'GS IVory', name_en = 'GS IVory'   WHERE paper_type_code = 'IR1';
UPDATE mst_paper_type SET name_ko = 'SC Manila', name_en = 'SC Manila'  WHERE paper_type_code = 'S11';
UPDATE mst_paper_type SET name_ko = 'KSC (FSC)', name_en = 'KSC (FSC)' WHERE paper_type_code = 'SM1';
-- ST1/K11/RP1/KS1 : MariaDB 데이터 없음 — 추후 오더유형 관리 메뉴에서 직접 입력 예정
UPDATE mst_paper_type SET name_ko = 'FT PACK',  name_en = 'FT PACK'    WHERE paper_type_code = 'ST1';
UPDATE mst_paper_type SET name_ko = 'Kraft',    name_en = 'Kraft'       WHERE paper_type_code = 'K11';
UPDATE mst_paper_type SET name_ko = 'RP',       name_en = 'RP'          WHERE paper_type_code = 'RP1';
UPDATE mst_paper_type SET name_ko = 'KS',       name_en = 'KS'          WHERE paper_type_code = 'KS1';

-- ── 2. mst_customer 초기 데이터 삽입 (MariaDB sales_order 기준 15건) ─
INSERT OR IGNORE INTO mst_customer (customer_code, customer_name, use_yn, sort_order) VALUES
  ('100142', '(주)흥아지업',          'Y',  1),
  ('100231', '현진제업(주)',           'Y',  2),
  ('100729', '나이스페이퍼(유)',       'Y',  3),
  ('100784', '(주)골든피앤피',         'Y',  4),
  ('101027', '(주)신승아이엔씨',       'Y',  5),
  ('101081', '주식회사 우리페이퍼',    'Y',  6),
  ('101101', '주식회사 에스에프지',    'Y',  7),
  ('101152', '양지페이퍼(주)',         'Y',  8),
  ('101186', '롯데웰푸드(주)',         'Y',  9),
  ('101190', '주식회사 에스페랑스',    'Y', 10),
  ('101200', '에이스팩(주)',           'Y', 11),
  ('101201', '주식회사 페이퍼칸',      'Y', 12),
  ('101202', '주식회사 디와이페이퍼',  'Y', 13),
  ('101211', '(주)대광지공',           'Y', 14),
  ('103054', '덕수산업(주)',           'Y', 15);
