-- ============================================================
-- 지종 마스터 (mst_paper_type)
-- RFC 연동 또는 수동 등록 기반 — 데이터 없으면 UI에 목록 미표시
-- ============================================================
CREATE TABLE IF NOT EXISTS mst_paper_type (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  paper_type_code TEXT  NOT NULL UNIQUE,  -- 지종코드 (예: S11)
  name_ko       TEXT,                     -- 한국어 명칭 (예: SC Manila) — null 허용
  name_en       TEXT,                     -- 영문 명칭 — null 허용
  remark        TEXT,                     -- 비고
  use_yn        TEXT  NOT NULL DEFAULT 'Y',
  sort_order    INTEGER NOT NULL DEFAULT 0,
  created_at    DATETIME DEFAULT (datetime('now'))
);

-- 인덱스
CREATE INDEX IF NOT EXISTS idx_mst_paper_type_code ON mst_paper_type(paper_type_code);
CREATE INDEX IF NOT EXISTS idx_mst_paper_type_use  ON mst_paper_type(use_yn);

-- ============================================================
-- 기본 데이터 INSERT (8개 지종 — name_ko는 NULL로 초기 등록)
-- 운영 중 RFC 또는 관리자 화면에서 명칭 업데이트 예정
-- ============================================================
INSERT INTO mst_paper_type (paper_type_code, name_ko, name_en, use_yn, sort_order) VALUES
  ('I11',  NULL, NULL, 'Y', 1),
  ('S11',  NULL, NULL, 'Y', 2),
  ('IR1',  NULL, NULL, 'Y', 3),
  ('SM1',  NULL, NULL, 'Y', 4),
  ('ST1',  NULL, NULL, 'Y', 5),
  ('K11',  NULL, NULL, 'Y', 6),
  ('RP1',  NULL, NULL, 'Y', 7),
  ('KS1',  NULL, NULL, 'Y', 8)
ON CONFLICT(paper_type_code) DO NOTHING;
