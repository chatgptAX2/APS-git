-- ============================================================
-- PQS 조합(#N) 계층 신설
-- ① pqs_sim_combo  — 신설 (헤더↔오더라인 사이 조합 단위)
-- ② pqs_sim_detail — combo_id 컬럼 추가
-- ③ pqs_var_history — combo_id 컬럼 추가
-- ④ pqs_sim_header — meter_val/roll_count 관련 컬럼 제거 (DROP COLUMN, SQLite 3.35+)
-- ⑤ 기존 데이터: 확정 취소로 삭제 예정이므로 마이그레이션 데이터 이전 없음
-- ============================================================

-- ① 조합 테이블 신설
CREATE TABLE IF NOT EXISTS pqs_sim_combo (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  pqs_code        TEXT    NOT NULL,          -- pqs_sim_header.pqs_code
  combo_key       TEXT    NOT NULL,          -- 그룹핑 키: 헤드코드+디테일코드 (예: S-2026-10-20-0001#1)
  detail_code     TEXT    NOT NULL,          -- 디테일코드 (예: #1, #2)
  combo_seq       INTEGER NOT NULL DEFAULT 1,-- 확정 건 내 순번 (1, 2, 3...)
  combo_type      TEXT    NOT NULL DEFAULT 'sheet', -- sheet|roll|mixed|exc
  machine_no      TEXT    NOT NULL DEFAULT '',
  basis_weight    REAL    NOT NULL DEFAULT 0,
  paper_type_code TEXT    NOT NULL DEFAULT '',
  jumbo_width     REAL    NOT NULL DEFAULT 0,-- 합계지폭(mm)
  loss_rate       REAL    NOT NULL DEFAULT 0,
  pok_count       INTEGER NOT NULL DEFAULT 0,-- 폭수(조합 레벨)
  order_count     INTEGER NOT NULL DEFAULT 0,-- 오더 라인 수
  -- ★ 변수 (조합 단위로 독립 보유)
  meter_val       REAL    NOT NULL DEFAULT 7000,     -- 미터수(I)
  roll_count      INTEGER NOT NULL DEFAULT 1,        -- 반영롤수(J)
  meter_auto      REAL,                             -- 자동 제안 미터수
  roll_count_auto INTEGER,                          -- 자동 제안 반영롤수
  is_manual_meter INTEGER NOT NULL DEFAULT 0,       -- 1=미터수 수동수정됨
  is_manual_roll  INTEGER NOT NULL DEFAULT 0,       -- 1=반영롤수 수동수정됨
  -- 계산식 참조
  formula_id      INTEGER,
  formula_version INTEGER,
  formula_constants TEXT,                           -- 산출 시점 상수 스냅샷 (JSON)
  -- 조합 집계
  total_expected_qty REAL DEFAULT 0,
  total_order_qty    REAL DEFAULT 0,
  total_shortage     REAL DEFAULT 0,
  shortage_count  INTEGER NOT NULL DEFAULT 0,
  surplus_count   INTEGER NOT NULL DEFAULT 0,
  exact_count     INTEGER NOT NULL DEFAULT 0,
  note            TEXT    DEFAULT '',
  created_at      TEXT    NOT NULL,
  updated_at      TEXT    NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_pqs_sim_combo_pqs_code   ON pqs_sim_combo(pqs_code);
CREATE INDEX IF NOT EXISTS idx_pqs_sim_combo_combo_key  ON pqs_sim_combo(combo_key);

-- ② pqs_sim_detail 에 combo_id 추가
ALTER TABLE pqs_sim_detail ADD COLUMN combo_id INTEGER;
CREATE INDEX IF NOT EXISTS idx_pqs_sim_detail_combo_id ON pqs_sim_detail(combo_id);

-- ③ pqs_var_history 에 combo_id 추가
ALTER TABLE pqs_var_history ADD COLUMN combo_id INTEGER;
CREATE INDEX IF NOT EXISTS idx_pqs_var_history_combo_id ON pqs_var_history(combo_id);

-- ④ pqs_sim_header 에 combo_count 컬럼 추가
--    (meter_val/roll_count 등 변수 컬럼은 D1이 DROP COLUMN 미지원 → 그대로 두고 사용 안 함)
ALTER TABLE pqs_sim_header ADD COLUMN combo_count INTEGER NOT NULL DEFAULT 0;
