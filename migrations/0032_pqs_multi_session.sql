-- ============================================================
-- PQS 다중 지폭조합 세션(sim_code) 병합 지원
-- ① pqs_sim_combo.sim_code  — 조합이 속한 지폭조합 세션 코드 (combo_key 앞부분으로 백필)
-- ② pqs_sim_header.sim_codes — 참조 세션 코드 목록(쉼표 구분). sim_code 는 대표(첫 번째) 세션 유지
-- ============================================================
ALTER TABLE pqs_sim_combo ADD COLUMN sim_code TEXT NOT NULL DEFAULT '';
UPDATE pqs_sim_combo
   SET sim_code = substr(combo_key, 1, instr(combo_key, '#') - 1)
 WHERE sim_code = '' AND instr(combo_key, '#') > 0;
CREATE INDEX IF NOT EXISTS idx_pqs_sim_combo_sim_code ON pqs_sim_combo(sim_code);

ALTER TABLE pqs_sim_header ADD COLUMN sim_codes TEXT NOT NULL DEFAULT '';
UPDATE pqs_sim_header SET sim_codes = sim_code WHERE sim_codes = '';
