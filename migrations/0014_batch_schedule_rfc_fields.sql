-- ============================================================
-- 0014 : sync_batch_schedule — RFC 실행 정보 컬럼 추가
--        (func_name, interface_table, dup_strategy)
--   배치 스케줄이 어떤 RFC 함수를, 어느 테이블에,
--   어떤 중복 전략으로 실행할지 스케줄 단위로 명시한다.
-- ============================================================

ALTER TABLE sync_batch_schedule ADD COLUMN func_name       TEXT NOT NULL DEFAULT '';
ALTER TABLE sync_batch_schedule ADD COLUMN interface_table TEXT NOT NULL DEFAULT '';
ALTER TABLE sync_batch_schedule ADD COLUMN dup_strategy    TEXT NOT NULL DEFAULT 'UPSERT_NULL';
