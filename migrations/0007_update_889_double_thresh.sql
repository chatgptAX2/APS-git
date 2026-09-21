-- 889-double-limit (TON 기준) → 889-double-thresh (MM 기준) 키 변경
-- AS-IS: 889mm 미만 지폭의 점보롤 1개 무게(TON)가 이 값 미만이면 N배폭 허용
-- TO-BE: 이 지폭(MM) 미만이며 5t 이하일 경우 배폭 가능

-- 기존 TON 기준 키 삭제
DELETE FROM aps_constraints WHERE key = '889-double-limit';

-- 신규 MM 기준 키 삽입
INSERT OR IGNORE INTO aps_constraints (key, value, value_type) VALUES
  ('889-double-thresh', '889', 'number');
