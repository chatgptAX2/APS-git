-- ============================================================
-- 제약조건 세트(aps_constraint_sets) 테이블 추가
-- 기존 aps_constraints 는 set_id 컬럼 추가 (NULL = 기본 세트)
-- ============================================================

-- 세트 메타 테이블
CREATE TABLE IF NOT EXISTS aps_constraint_sets (
  id          INTEGER  PRIMARY KEY AUTOINCREMENT,
  name        TEXT     NOT NULL DEFAULT '기본 제약조건',
  is_default  INTEGER  NOT NULL DEFAULT 0,   -- 1 = 기본 세트 (삭제 불가)
  created_at  DATETIME DEFAULT (datetime('now')),
  updated_at  DATETIME DEFAULT (datetime('now')),
  created_by  TEXT,
  note        TEXT
);

-- 기본 세트 삽입 (ID=1 고정)
INSERT OR IGNORE INTO aps_constraint_sets (id, name, is_default, created_by)
VALUES (1, '기본 제약조건', 1, 'system');

-- aps_constraints 에 set_id 컬럼 추가
-- NULL → 기본 세트(ID=1) 와 동일하게 취급
ALTER TABLE aps_constraints ADD COLUMN set_id INTEGER NOT NULL DEFAULT 1;

-- 기존 행을 모두 set_id=1 (기본 세트)로 마이그레이션
UPDATE aps_constraints SET set_id = 1 WHERE set_id IS NULL OR set_id = 0;

-- 복합 유니크: 세트 내에서 key 는 유일
-- (기존 UNIQUE(key) 제약조건은 더 이상 쓸 수 없으므로 새 인덱스 생성)
CREATE UNIQUE INDEX IF NOT EXISTS idx_aps_constraints_set_key ON aps_constraints(set_id, key);
CREATE INDEX IF NOT EXISTS idx_aps_constraints_set_id ON aps_constraints(set_id);
