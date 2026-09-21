-- ============================================================
-- APS 운영 테이블: 제약조건(aps_constraints) + 예외규칙(aps_exc_rules)
-- ============================================================

-- 제약조건 키-값 저장소
CREATE TABLE IF NOT EXISTS aps_constraints (
  id          INTEGER  PRIMARY KEY AUTOINCREMENT,
  key         TEXT     NOT NULL UNIQUE,
  value       TEXT     NOT NULL,
  value_type  TEXT     NOT NULL DEFAULT 'string',  -- string | number | boolean | json
  updated_at  DATETIME DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_aps_constraints_key ON aps_constraints(key);

-- 기본 제약조건 시드 데이터 (545-thresh, 889-thresh 포함)
INSERT OR IGNORE INTO aps_constraints (key, value, value_type) VALUES
  ('mimi',            '30',           'number'),
  ('noprod-limit',    '625',          'number'),
  ('545-thresh',      '545',          'number'),
  ('889-thresh',      '899',          'number'),
  ('889-double-limit','5',            'number'),
  ('moq',             '3',            'number'),
  ('moq-same',        '1.5',          'number'),
  ('wj-ratio',        '60',           'number'),
  ('dpok-ratio',      '30',           'number'),
  ('wj-separate',     'yes',          'string'),
  ('exc-japan',       'true',         'boolean'),
  ('exc-special',     'true',         'boolean'),
  ('exc-flagged',     'true',         'boolean'),
  ('exc-phil',        'false',        'boolean'),
  ('exc-customers',   '',             'string'),
  ('stock-millroll',  'true',         'boolean'),
  ('stock-sheet',     'true',         'boolean'),
  ('stock-new',       'true',         'boolean');

-- 예외 오더 분리 규칙
CREATE TABLE IF NOT EXISTS aps_exc_rules (
  id             INTEGER  PRIMARY KEY AUTOINCREMENT,
  rule_name      TEXT,
  order_type     TEXT,
  customer_code  TEXT,
  customer_name  TEXT,
  paper_type     TEXT,
  basis_weight   TEXT,
  paper_width    TEXT,
  order_qty_min  REAL,
  order_qty_max  REAL,
  rule_order     INTEGER  NOT NULL DEFAULT 0,
  is_active      INTEGER  NOT NULL DEFAULT 1,
  note           TEXT,
  created_at     DATETIME DEFAULT (datetime('now')),
  updated_at     DATETIME DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_aps_exc_rules_active ON aps_exc_rules(is_active);
CREATE INDEX IF NOT EXISTS idx_aps_exc_rules_order  ON aps_exc_rules(rule_order);
