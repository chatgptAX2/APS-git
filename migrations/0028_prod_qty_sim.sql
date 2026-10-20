-- ============================================================
-- 생산수량 시뮬레이션 — 4개 신규 테이블
-- ============================================================

-- ① 계산식 마스터 (조합유형별 계산식 버전 관리)
CREATE TABLE IF NOT EXISTS pqs_formula_master (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  combo_type      TEXT    NOT NULL,          -- 'sheet'|'roll'|'mixed'|'exc'
  formula_name    TEXT    NOT NULL,          -- 사용자 표시명
  formula_expr    TEXT    NOT NULL,          -- 계산식 문자열 (예: '(I*1000/E/500)*H*J')
  variables       TEXT    NOT NULL DEFAULT '[]',  -- JSON: 사용 변수 목록
  constants       TEXT    NOT NULL DEFAULT '{}',  -- JSON: {reams_per_unit:500, mm_per_m:1000, mimi_mm:30}
  decimal_places  INTEGER NOT NULL DEFAULT 2,     -- 반올림 소수 자릿수
  version         INTEGER NOT NULL DEFAULT 1,
  valid_from      TEXT    NOT NULL,          -- 적용 시작일 (YYYY-MM-DD)
  valid_to        TEXT,                      -- 적용 종료일 (NULL = 현재 사용중)
  is_active       INTEGER NOT NULL DEFAULT 1,-- 1=사용, 0=비사용
  note            TEXT    DEFAULT '',
  created_by      TEXT    NOT NULL DEFAULT '사용자',
  created_at      TEXT    NOT NULL,
  updated_at      TEXT    NOT NULL
);

-- Sheet 조합 계산식 초기 데이터 (version=1)
INSERT INTO pqs_formula_master
  (combo_type, formula_name, formula_expr, variables, constants,
   decimal_places, version, valid_from, is_active, note, created_by, created_at, updated_at)
VALUES (
  'sheet',
  'Sheet 조합 표준 계산식 v1',
  '(I * mm_per_m / E / reams_per_unit) * H * J',
  '["E","F","H","I","J"]',
  '{"reams_per_unit":500,"mm_per_m":1000,"mimi_mm":30}',
  2, 1, '2026-01-01', 1,
  '매수=(I×1000/E), 예상수량(R)=매수/500×폭수×반영롤수',
  '사용자',
  datetime('now','localtime'),
  datetime('now','localtime')
);

-- ② 생산수량 시뮬레이션 헤더 (조합 1건 단위)
CREATE TABLE IF NOT EXISTS pqs_sim_header (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  pqs_code        TEXT    NOT NULL UNIQUE,   -- 생산수량 시뮬레이션 코드 (PQS-YYYYMMDD-NNNN)
  sim_code        TEXT    NOT NULL,          -- 참조 지폭조합 sim_code (aps_sim_sessions.sim_code)
  detail_id       INTEGER,                   -- 참조 aps_sim_session_details.id (특정 디테일 라인 묶음)
  combo_type      TEXT    NOT NULL,          -- 'sheet'|'roll'|'mixed'|'exc'
  formula_id      INTEGER,                   -- pqs_formula_master.id (산출 시점)
  formula_version INTEGER,                   -- 산출 시점 계산식 버전
  formula_constants TEXT,                    -- JSON: 산출 시점 상수 스냅샷
  machine_no      TEXT    NOT NULL DEFAULT '',
  basis_weight    REAL    NOT NULL DEFAULT 0,
  paper_type_code TEXT    NOT NULL DEFAULT '',
  jumbo_width     REAL    NOT NULL DEFAULT 0,-- 합계지폭(mm)
  loss_rate       REAL    NOT NULL DEFAULT 0,
  meter_val       REAL    NOT NULL DEFAULT 0,       -- 미터수(I) — 조합 공통
  roll_count      INTEGER NOT NULL DEFAULT 1,       -- 반영롤수(J) — 조합 공통
  meter_auto      REAL,                             -- 자동 제안 미터수
  roll_count_auto INTEGER,                          -- 자동 제안 반영롤수
  is_manual_meter INTEGER NOT NULL DEFAULT 0,       -- 1=미터수 수동수정됨
  is_manual_roll  INTEGER NOT NULL DEFAULT 0,       -- 1=반영롤수 수동수정됨
  status          TEXT    NOT NULL DEFAULT 'DRAFT', -- DRAFT|SAVED|CONFIRMED
  is_recombo      INTEGER NOT NULL DEFAULT 0,       -- 1=재조합으로 생성
  parent_pqs_code TEXT,                             -- 재조합 원본 pqs_code
  pok_count       INTEGER NOT NULL DEFAULT 0,       -- 폭수(조합 레벨)
  order_count     INTEGER NOT NULL DEFAULT 0,
  total_expected_qty REAL DEFAULT 0,                -- 예상수량 합계(R)
  total_order_qty    REAL DEFAULT 0,                -- 오더수량 합계(R)
  total_shortage     REAL DEFAULT 0,                -- 부족수량 합계(R, 음수가 부족)
  shortage_count  INTEGER NOT NULL DEFAULT 0,       -- 부족 라인 수
  surplus_count   INTEGER NOT NULL DEFAULT 0,       -- 잉여 라인 수
  exact_count     INTEGER NOT NULL DEFAULT 0,       -- 일치 라인 수
  note            TEXT    DEFAULT '',
  created_by      TEXT    NOT NULL DEFAULT '사용자',
  created_at      TEXT    NOT NULL,
  confirmed_at    TEXT,
  updated_at      TEXT    NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_pqs_sim_header_sim_code  ON pqs_sim_header(sim_code);
CREATE INDEX IF NOT EXISTS idx_pqs_sim_header_status    ON pqs_sim_header(status);
CREATE INDEX IF NOT EXISTS idx_pqs_sim_header_combo_type ON pqs_sim_header(combo_type);

-- ③ 생산수량 시뮬레이션 디테일 (라인별 산출)
CREATE TABLE IF NOT EXISTS pqs_sim_detail (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  pqs_code        TEXT    NOT NULL,          -- pqs_sim_header.pqs_code
  seon_code       TEXT    NOT NULL,          -- 세선코드 예: S-2026-10-20-0001#1
  seq_no          INTEGER NOT NULL DEFAULT 1,
  sap_order_no    TEXT    NOT NULL DEFAULT '',
  sap_item_no     TEXT    NOT NULL DEFAULT '',
  customer_name   TEXT    DEFAULT '',
  paper_width     REAL    NOT NULL DEFAULT 0, -- 지폭(주문, 가로) C
  real_width      REAL    NOT NULL DEFAULT 0, -- 실지폭(조합 적용 후) G
  paper_height    REAL    NOT NULL DEFAULT 0, -- 지장(세로) E — 계산식 분모
  order_qty_r     REAL    NOT NULL DEFAULT 0, -- 오더수량(R) F
  pok_count       INTEGER NOT NULL DEFAULT 1, -- 폭수(H) 1=단폭, 2=2배폭
  unit            TEXT    NOT NULL DEFAULT 'R',-- 오더 단위
  paper_type_code TEXT    DEFAULT '',
  -- 개별 변수 (조합 공통값 상속, 개별 적용 시 별도)
  meter_val       REAL,                       -- 개별 미터수 (NULL=조합공통 사용)
  roll_count      INTEGER,                    -- 개별 반영롤수 (NULL=조합공통 사용)
  is_individual   INTEGER NOT NULL DEFAULT 0, -- 1=개별값 적용됨
  -- 산출 결과
  sheets_per_unit REAL,                       -- 매수 = I*1000/E
  expected_qty    REAL,                       -- 예상수량(K) (R)
  shortage_qty    REAL,                       -- 부족수량(L) = K-F
  judgment        TEXT,                       -- 'shortage'|'surplus'|'exact'
  -- 실지폭 불일치 경고
  width_mismatch  INTEGER NOT NULL DEFAULT 0, -- 1=실지폭 불일치
  width_expected  REAL,                       -- 규칙 계산 예상 실지폭
  -- 계산 근거
  formula_id      INTEGER,
  formula_constants TEXT,                     -- 산출 시점 상수 스냅샷
  formula_version INTEGER,
  note            TEXT    DEFAULT '',
  created_at      TEXT    NOT NULL,
  updated_at      TEXT    NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_pqs_sim_detail_pqs_code ON pqs_sim_detail(pqs_code);
CREATE INDEX IF NOT EXISTS idx_pqs_sim_detail_seon_code ON pqs_sim_detail(seon_code);

-- ④ 변수 수동 수정 이력
CREATE TABLE IF NOT EXISTS pqs_var_history (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  pqs_code        TEXT    NOT NULL,   -- pqs_sim_header.pqs_code
  detail_id       INTEGER,            -- pqs_sim_detail.id (개별 라인 수정 시) / NULL=헤더공통
  field_name      TEXT    NOT NULL,   -- 'meter_val'|'roll_count'
  old_val         REAL    NOT NULL,
  new_val         REAL    NOT NULL,
  auto_suggested  REAL,               -- 자동 제안값
  modified_by     TEXT    NOT NULL DEFAULT '사용자',
  modified_at     TEXT    NOT NULL,
  reason          TEXT    DEFAULT '',
  judgment_before TEXT,               -- 수정 전 판정 ('shortage'|'surplus'|'exact')
  judgment_after  TEXT                -- 수정 후 판정
);
CREATE INDEX IF NOT EXISTS idx_pqs_var_history_pqs_code ON pqs_var_history(pqs_code);
