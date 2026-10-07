-- ============================================================
-- 0018_exc_rule_groups.sql
-- 예외 오더 분리 규정 그룹(Group) 구조 추가
-- ============================================================

-- ① 그룹 메타 테이블 생성
CREATE TABLE IF NOT EXISTS aps_exc_rule_groups (
  id          INTEGER  PRIMARY KEY AUTOINCREMENT,
  name        TEXT     NOT NULL DEFAULT '기본 그룹',
  is_default  INTEGER  NOT NULL DEFAULT 0,
  created_at  DATETIME DEFAULT (datetime('now')),
  updated_at  DATETIME DEFAULT (datetime('now')),
  created_by  TEXT,
  note        TEXT
);

-- ② 기본 그룹 삽입 (id=1, is_default=1)
INSERT OR IGNORE INTO aps_exc_rule_groups (id, name, is_default, created_by)
VALUES (1, '기본 그룹', 1, 'system');

-- ③ 기존 aps_exc_rules 에 group_id 컬럼 추가
ALTER TABLE aps_exc_rules ADD COLUMN group_id INTEGER NOT NULL DEFAULT 1;

-- ④ 기존 데이터 전부 기본 그룹으로 편입
UPDATE aps_exc_rules SET group_id = 1 WHERE group_id IS NULL OR group_id = 0;

-- ⑤ 인덱스: group_id 기준 조회 성능
CREATE INDEX IF NOT EXISTS idx_aps_exc_rules_group ON aps_exc_rules(group_id);
