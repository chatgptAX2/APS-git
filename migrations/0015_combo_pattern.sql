-- aps_combo_pattern: 수기 조합 학습 패턴 테이블
-- 사용자가 수기로 완성한 조합을 "정답 패턴"으로 등록하여
-- 시뮬레이션 알고리즘 탐색 시 우선 적용
CREATE TABLE IF NOT EXISTS aps_combo_pattern (
  id           INTEGER  PRIMARY KEY AUTOINCREMENT,
  pattern_name TEXT     NOT NULL,                  -- 패턴 이름 (예: "8월 표준 3호기 패턴")
  machine_no   TEXT     NOT NULL,                  -- 적용 호기 ('2' | '3')
  basis_weight INTEGER  DEFAULT 0,                 -- 0 = 전 평량 공통, >0 = 특정 평량 전용
  -- 지폭 조합: JSON 배열 (오름차순 정렬) — 예: "[595, 1091, 1194]"
  -- 알고리즘이 이 지폭 집합이 remaining에 있으면 최우선 조합으로 확정
  widths_json  TEXT     NOT NULL,                  -- JSON: number[]
  widths_sum   INTEGER  NOT NULL,                  -- widths 합계 (검색/필터용)
  pok_count    INTEGER  NOT NULL,                  -- 폭 수
  is_active    INTEGER  NOT NULL DEFAULT 1,        -- 1=활성, 0=비활성
  hit_count    INTEGER  NOT NULL DEFAULT 0,        -- 알고리즘이 이 패턴으로 조합 확정한 횟수
  memo         TEXT     DEFAULT '',                -- 메모
  created_by   TEXT     DEFAULT '',
  created_at   DATETIME DEFAULT (datetime('now')),
  updated_at   DATETIME DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_aps_combo_pattern_machine
  ON aps_combo_pattern (machine_no, is_active);

CREATE INDEX IF NOT EXISTS idx_aps_combo_pattern_widths_sum
  ON aps_combo_pattern (widths_sum, machine_no);
