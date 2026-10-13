-- ============================================================
-- 기계마스터 DB화 (mst_machine)
-- 기존 코드 하드코딩 값(machines 배열)을 DB로 이전
-- ============================================================

CREATE TABLE IF NOT EXISTS mst_machine (
  id               INTEGER  PRIMARY KEY AUTOINCREMENT,
  machine_no       TEXT     NOT NULL UNIQUE,          -- 호기번호 '2', '3'
  machine_name     TEXT     NOT NULL,                 -- '2호기', '3호기'
  max_width        INTEGER  NOT NULL,                 -- 최대 점보롤 지폭 (mm)
  min_width        INTEGER  NOT NULL,                 -- 최소 점보롤 지폭 (mm)
  max_pok          INTEGER  NOT NULL DEFAULT 4,       -- 최대 폭수
  max_cutting      INTEGER  NOT NULL DEFAULT 7,       -- 지장 방향 최대 커팅 횟수 (fallback)
  max_cutting3     INTEGER  NOT NULL DEFAULT 7,       -- 3인치 코어 최대 커팅
  max_cutting6     INTEGER  NOT NULL DEFAULT 7,       -- 6인치 코어 최대 커팅
  max_cutting12    INTEGER  NOT NULL DEFAULT 4,       -- 12인치 코어 최대 커팅
  four_pok_min_width INTEGER,                         -- 4폭 최소 지폭 (null=제한없음)
  mimi             INTEGER  NOT NULL DEFAULT 30,      -- 배폭 미미 간격 (mm)
  no_prod_limit    INTEGER  NOT NULL DEFAULT 625,     -- 단독 생산 불가 기준 지폭 (mm)
  bw_exception_list   TEXT,                           -- 평량 예외 목록 ('300,500,550')
  bw_exception_max_width INTEGER,                     -- 예외 평량 최대 지폭
  description      TEXT,                              -- 호기 설명
  note             TEXT,                              -- 비고
  -- 중첩 배열은 JSON 컬럼으로 저장
  length_limits    TEXT     NOT NULL DEFAULT '[]',    -- 점보롤 평량별 최대 권취 길이 [{basisWeight, maxLen}]
  sheet_limits     TEXT     NOT NULL DEFAULT '[]',    -- 시트 평량별 생산 길이 [{basisWeight, minLen, maxLen, milrolLen}]
  roll_limits3     TEXT     NOT NULL DEFAULT '[]',    -- 밀롤 3인치 평량별 최대 길이 [{basisWeight, maxLen}]
  roll_limits12    TEXT     NOT NULL DEFAULT '[]',    -- 밀롤 12인치 평량별 최대 길이 [{basisWeight, maxLen}]
  cutting_exceptions TEXT   NOT NULL DEFAULT '[]',    -- 커팅 예외 [{bw, cutting3, cutting6, cutting12}]
  is_active        INTEGER  NOT NULL DEFAULT 1,
  created_at       DATETIME DEFAULT (DATETIME('now', 'localtime')),
  updated_at       DATETIME DEFAULT (DATETIME('now', 'localtime'))
);

-- 2호기 초기 데이터
INSERT INTO mst_machine (
  machine_no, machine_name, max_width, min_width, max_pok,
  max_cutting, max_cutting3, max_cutting6, max_cutting12,
  four_pok_min_width, mimi, no_prod_limit,
  bw_exception_list, bw_exception_max_width,
  description, note,
  length_limits, sheet_limits, roll_limits3, roll_limits12, cutting_exceptions
) VALUES (
  '2', '2호기', 2520, 2400, 4,
  7, 7, 7, 4,
  630, 30, 625,
  NULL, NULL,
  '크라프트 / 골판지 원지',
  '620×4폭 불가 | 545 + 940 + 470×2+30 = 2,455 가능',
  '[{"basisWeight":200,"maxLen":23000},{"basisWeight":220,"maxLen":20500},{"basisWeight":230,"maxLen":20500},{"basisWeight":240,"maxLen":18500},{"basisWeight":250,"maxLen":17500},{"basisWeight":280,"maxLen":16000},{"basisWeight":300,"maxLen":15000},{"basisWeight":350,"maxLen":13000}]',
  '[{"basisWeight":200,"minLen":7600,"maxLen":11500,"milrolLen":11500},{"basisWeight":220,"minLen":6800,"maxLen":10250,"milrolLen":10250},{"basisWeight":230,"minLen":6500,"maxLen":10250,"milrolLen":10250},{"basisWeight":240,"minLen":6200,"maxLen":9250,"milrolLen":9250},{"basisWeight":250,"minLen":5800,"maxLen":8750,"milrolLen":8750},{"basisWeight":260,"minLen":5800,"maxLen":8750,"milrolLen":8750},{"basisWeight":280,"minLen":5300,"maxLen":8000,"milrolLen":8000},{"basisWeight":300,"minLen":5100,"maxLen":7750,"milrolLen":7750},{"basisWeight":350,"minLen":4300,"maxLen":6500,"milrolLen":6500},{"basisWeight":400,"minLen":3800,"maxLen":5700,"milrolLen":5700}]',
  '[{"basisWeight":220,"maxLen":4300},{"basisWeight":240,"maxLen":3800},{"basisWeight":280,"maxLen":3500},{"basisWeight":300,"maxLen":3000},{"basisWeight":350,"maxLen":2450},{"basisWeight":400,"maxLen":2250},{"basisWeight":450,"maxLen":1850}]',
  '[{"basisWeight":220,"maxLen":6000},{"basisWeight":240,"maxLen":5700},{"basisWeight":260,"maxLen":5200},{"basisWeight":280,"maxLen":4800},{"basisWeight":300,"maxLen":4500},{"basisWeight":350,"maxLen":4000},{"basisWeight":400,"maxLen":3500},{"basisWeight":450,"maxLen":2900}]',
  '[]'
);

-- 3호기 초기 데이터
INSERT INTO mst_machine (
  machine_no, machine_name, max_width, min_width, max_pok,
  max_cutting, max_cutting3, max_cutting6, max_cutting12,
  four_pok_min_width, mimi, no_prod_limit,
  bw_exception_list, bw_exception_max_width,
  description, note,
  length_limits, sheet_limits, roll_limits3, roll_limits12, cutting_exceptions
) VALUES (
  '3', '3호기', 3420, 3300, 4,
  7, 7, 7, 4,
  NULL, 30, 625,
  '300,500,550', 3410,
  '크라프트 / 중량지 / 특수지',
  '300/500/550g/m² 평량은 최대지폭 3,410mm 적용 | 4폭 최소조건 없음 (fourPokMin=null)',
  '[{"basisWeight":280,"maxLen":20000},{"basisWeight":300,"maxLen":19200},{"basisWeight":310,"maxLen":18000},{"basisWeight":350,"maxLen":16000},{"basisWeight":380,"maxLen":14200},{"basisWeight":390,"maxLen":14400},{"basisWeight":400,"maxLen":14200},{"basisWeight":450,"maxLen":12000},{"basisWeight":500,"maxLen":10800},{"basisWeight":550,"maxLen":10000}]',
  '[{"basisWeight":220,"minLen":6800,"maxLen":11000,"milrolLen":11000},{"basisWeight":240,"minLen":6200,"maxLen":10250,"milrolLen":11000},{"basisWeight":260,"minLen":5100,"maxLen":10000,"milrolLen":8000},{"basisWeight":280,"minLen":5100,"maxLen":10000,"milrolLen":8000},{"basisWeight":300,"minLen":5100,"maxLen":9800,"milrolLen":9200},{"basisWeight":310,"minLen":5000,"maxLen":8800,"milrolLen":7800},{"basisWeight":340,"minLen":4800,"maxLen":8200,"milrolLen":7000},{"basisWeight":350,"minLen":4500,"maxLen":8000,"milrolLen":7200},{"basisWeight":390,"minLen":3800,"maxLen":7300,"milrolLen":6900},{"basisWeight":400,"minLen":3800,"maxLen":7300,"milrolLen":6900},{"basisWeight":450,"minLen":3400,"maxLen":6000,"milrolLen":5400},{"basisWeight":465,"minLen":3500,"maxLen":5500,"milrolLen":5000},{"basisWeight":500,"minLen":3000,"maxLen":5400,"milrolLen":5000},{"basisWeight":550,"minLen":2700,"maxLen":5000,"milrolLen":4600}]',
  '[{"basisWeight":220,"maxLen":4300},{"basisWeight":240,"maxLen":3800},{"basisWeight":280,"maxLen":3500},{"basisWeight":300,"maxLen":3000},{"basisWeight":350,"maxLen":2450},{"basisWeight":400,"maxLen":2250},{"basisWeight":450,"maxLen":1850}]',
  '[{"basisWeight":220,"maxLen":6000},{"basisWeight":240,"maxLen":5700},{"basisWeight":260,"maxLen":5200},{"basisWeight":280,"maxLen":4800},{"basisWeight":300,"maxLen":4500},{"basisWeight":350,"maxLen":4000},{"basisWeight":400,"maxLen":3500},{"basisWeight":450,"maxLen":2900}]',
  '[{"bw":220,"cutting3":6,"cutting6":6,"cutting12":4}]'
);
