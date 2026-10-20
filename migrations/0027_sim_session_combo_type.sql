-- 0027: aps_sim_sessions 에 combo_type 컬럼 추가
-- 조합유형: 'roll' | 'sheet' | 'mixed' | 'exc'
-- 기존 데이터는 NULL (미분류) 허용, 신규 확정부터 기록됨
ALTER TABLE aps_sim_sessions ADD COLUMN combo_type TEXT DEFAULT NULL;
