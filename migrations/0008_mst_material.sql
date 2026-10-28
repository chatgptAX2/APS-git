-- ============================================================
-- 자재 마스터 (SAP 연동)
-- 생성일: 2026-09-22
-- ============================================================
CREATE TABLE IF NOT EXISTS mst_material (
  id              INTEGER  PRIMARY KEY AUTOINCREMENT,
  material_code   TEXT     NOT NULL UNIQUE,           -- SAP 자재코드
  material_name   TEXT     NOT NULL,                  -- 자재명
  item_type       TEXT     NOT NULL,                  -- 품목유형 (F=제품, H=반제품)
  machine_no      TEXT     NOT NULL,                  -- 생산호기 (1/2/3)
  packing_type    TEXT,                               -- 포장방법 (A=Sheet속포장, B=Sheet벌크포장, NULL=Roll)
  basis_weight    REAL     NOT NULL,                  -- 평량 (g/m2)
  paper_width     INTEGER  NOT NULL,                  -- 지폭 (mm)
  paper_length    INTEGER,                            -- 지장 (mm)
  is_active       INTEGER  NOT NULL DEFAULT 1,        -- 활성 여부 (1=활성, 0=비활성)
  created_at      DATETIME DEFAULT (DATETIME('now', 'localtime')),
  updated_at      DATETIME DEFAULT (DATETIME('now', 'localtime')),
  synced_at       DATETIME                            -- SAP 마지막 동기화일시
);

CREATE INDEX IF NOT EXISTS idx_mst_material_code    ON mst_material(material_code);
CREATE INDEX IF NOT EXISTS idx_mst_material_bweight ON mst_material(basis_weight);
CREATE INDEX IF NOT EXISTS idx_mst_material_width   ON mst_material(paper_width);
CREATE INDEX IF NOT EXISTS idx_mst_material_machine ON mst_material(machine_no);
CREATE INDEX IF NOT EXISTS idx_mst_material_active  ON mst_material(is_active);
