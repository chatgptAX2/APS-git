-- ============================================================
-- 자재 마스터 (MariaDB mat_master → D1 동기화 테이블)
-- SAP에서 Spring Boot로 수신한 자재 정보를 D1에 캐시
-- aps_exc_rules 등과 조인하여 APS 규칙 엔진에서 활용
-- 생성일: 2026-09-22
-- ============================================================
CREATE TABLE IF NOT EXISTS mst_material (
  id              INTEGER  PRIMARY KEY AUTOINCREMENT,
  plant           TEXT,                               -- 플랜트 코드 (예: P100)
  material_code   TEXT     NOT NULL UNIQUE,           -- SAP 자재코드 (mat_master.mat_code)
  material_name   TEXT     NOT NULL,                  -- 자재명 (mat_master.description)
  base_unit       TEXT,                               -- 기본단위 (KG, R, EA 등)
  item_group      TEXT,                               -- 품목그룹 (FERT=제품, HALB=반제품)
  item_type       TEXT,                               -- 품목유형 코드 (F=제품, H=반제품)
  item_type_name  TEXT,                               -- 품목유형명 (제품, 반제품)
  conv_kg         REAL,                               -- KG 환산계수
  conv_r          REAL,                               -- R(롤) 환산계수
  conv_ton        REAL,                               -- TON 환산계수
  conv_sok        REAL,                               -- 속 환산계수
  conv_ea         REAL,                               -- EA 환산계수
  paper_type_code TEXT,                               -- 지종코드 (예: S11, ST1)
  paper_type_name TEXT,                               -- 지종명 (예: SC Manila, FT PACK)
  basis_weight    REAL,                               -- 평량 (g/m2)
  paper_width     INTEGER,                            -- 지폭 (mm)
  paper_length    INTEGER,                            -- 지장 (mm, NULL=Roll)
  pack_code       TEXT,                               -- 포장코드 (A=Sheet속, B=Sheet벌크, NULL=Roll)
  machine_no      TEXT,                               -- 생산호기 (1/2/3)
  prod_type       TEXT,                               -- 생산유형 (Roll, Sheet-속, Sheet-벌크)
  is_active       INTEGER  NOT NULL DEFAULT 1,        -- 활성 여부 (1=활성, 0=비활성)
  synced_at       DATETIME,                           -- Spring→D1 마지막 동기화일시
  created_at      DATETIME DEFAULT (DATETIME('now', 'localtime')),
  updated_at      DATETIME DEFAULT (DATETIME('now', 'localtime'))
);

CREATE INDEX IF NOT EXISTS idx_mst_material_code       ON mst_material(material_code);
CREATE INDEX IF NOT EXISTS idx_mst_material_plant      ON mst_material(plant);
CREATE INDEX IF NOT EXISTS idx_mst_material_bweight    ON mst_material(basis_weight);
CREATE INDEX IF NOT EXISTS idx_mst_material_width      ON mst_material(paper_width);
CREATE INDEX IF NOT EXISTS idx_mst_material_machine    ON mst_material(machine_no);
CREATE INDEX IF NOT EXISTS idx_mst_material_paper_type ON mst_material(paper_type_code);
CREATE INDEX IF NOT EXISTS idx_mst_material_prod_type  ON mst_material(prod_type);
CREATE INDEX IF NOT EXISTS idx_mst_material_active     ON mst_material(is_active);
