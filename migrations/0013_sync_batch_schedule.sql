-- ============================================================
-- 0013 : RFC 동기화 전용 설정 테이블 + 배치 스케줄 테이블
-- ============================================================

-- ① rfc_sync_config — RFC 동기화 설정 전용 테이블
--    (기존 aps_constraints의 rfc-sync-* JSON 키를 완전히 대체)
CREATE TABLE IF NOT EXISTS rfc_sync_config (
  id              INTEGER  PRIMARY KEY AUTOINCREMENT,
  target          TEXT     NOT NULL UNIQUE,   -- mat | customer | papertype
  func_name       TEXT     NOT NULL DEFAULT '',
  params          TEXT     NOT NULL DEFAULT '{}',  -- JSON 문자열
  enabled         INTEGER  NOT NULL DEFAULT 0,     -- 0=비활성, 1=활성
  -- 인터페이스 테이블: RFC 호출 데이터가 최종 저장되는 D1 테이블명
  interface_table TEXT     NOT NULL DEFAULT '',
  -- 중복 코드 처리 전략
  --   INSERT_ONLY : 중복 코드면 무시 (INSERT OR IGNORE)
  --   UPSERT_NULL : INSERT + NULL 필드만 UPDATE (기본)
  --   FULL_UPSERT : INSERT + 전체 필드 UPDATE
  dup_strategy    TEXT     NOT NULL DEFAULT 'UPSERT_NULL',
  updated_at      DATETIME DEFAULT (datetime('now'))
);

-- 기본 3개 target 시드
INSERT OR IGNORE INTO rfc_sync_config (target, func_name, params, interface_table, dup_strategy) VALUES
  ('mat',       '', '{}', 'mst_material',  'UPSERT_NULL'),
  ('customer',  '', '{}', 'mst_customer',  'UPSERT_NULL'),
  ('papertype', '', '{}', 'mst_paper_type','UPSERT_NULL');

-- 기존 aps_constraints 의 rfc-sync-* 값을 rfc_sync_config 로 마이그레이션
-- (func_name, params, enabled 만 옮김 — interface_table/dup_strategy는 기본값 유지)
INSERT OR IGNORE INTO rfc_sync_config (target, func_name, params, enabled, interface_table, dup_strategy)
SELECT
  REPLACE(key, 'rfc-sync-', '') AS target,
  COALESCE(json_extract(value, '$.func_name'), '')   AS func_name,
  COALESCE(json_extract(value, '$.params'),   '{}')  AS params,
  COALESCE(json_extract(value, '$.enabled'),  0)     AS enabled,
  CASE REPLACE(key, 'rfc-sync-', '')
    WHEN 'mat'       THEN 'mst_material'
    WHEN 'customer'  THEN 'mst_customer'
    WHEN 'papertype' THEN 'mst_paper_type'
    ELSE ''
  END AS interface_table,
  'UPSERT_NULL' AS dup_strategy
FROM aps_constraints
WHERE key IN ('rfc-sync-mat','rfc-sync-customer','rfc-sync-papertype')
  AND json_extract(value, '$.func_name') IS NOT NULL
  AND json_extract(value, '$.func_name') != '';

-- ② sync_batch_schedule — 배치 스케줄 관리 테이블
CREATE TABLE IF NOT EXISTS sync_batch_schedule (
  id            INTEGER  PRIMARY KEY AUTOINCREMENT,
  schedule_name TEXT     NOT NULL,             -- 스케줄 이름 (사용자 입력)
  target        TEXT     NOT NULL,             -- mat | customer | papertype
  cron_expr     TEXT     NOT NULL,             -- cron 표현식 (예: 0 2 * * *)
  is_active     INTEGER  NOT NULL DEFAULT 1,   -- 0=비활성, 1=활성
  last_run_at   DATETIME,                      -- 마지막 실행 시각
  last_run_status TEXT,                        -- SUCCESS | ERROR | MOCK
  last_run_msg  TEXT,                          -- 마지막 실행 결과 메시지
  note          TEXT,                          -- 비고
  created_at    DATETIME DEFAULT (datetime('now')),
  updated_at    DATETIME DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_sync_batch_target   ON sync_batch_schedule(target);
CREATE INDEX IF NOT EXISTS idx_sync_batch_active   ON sync_batch_schedule(is_active);
