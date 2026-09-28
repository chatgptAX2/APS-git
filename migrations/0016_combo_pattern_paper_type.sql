-- 조합 학습 패턴에 자재코드(paper_type_code) 컬럼 추가
ALTER TABLE aps_combo_pattern ADD COLUMN paper_type_code TEXT DEFAULT '';

-- 자재코드 기반 인덱스 추가
CREATE INDEX IF NOT EXISTS idx_aps_combo_pattern_ptc ON aps_combo_pattern (machine_no, paper_type_code, is_active);
