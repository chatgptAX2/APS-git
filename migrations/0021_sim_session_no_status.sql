-- ============================================================
-- 0021_sim_session_no_status.sql
-- 확정/취소 상태값 폐기 → 삭제 방식 전환
-- SQLite는 DROP COLUMN 미지원이므로 컬럼은 유지하되
-- 애플리케이션 로직에서 status 컬럼을 무시함
-- 단, sent_at 기반 오더생성 완료 구분은 유지하기 위해
-- aps_sim_sessions 에 sent_at 컬럼이 없으면 추가
-- ============================================================

-- aps_sim_session_details 에 sent_at 컬럼 추가 (오더생성 완료 시각 기록)
-- (status 컬럼은 레거시로 남겨두되 코드에서는 사용 안 함)
ALTER TABLE aps_sim_session_details ADD COLUMN sent_at DATETIME;
