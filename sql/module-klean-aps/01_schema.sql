-- ============================================================
-- Klean-APS 모듈: 지폭조합 및 생산계획 스케줄링
-- 실행 순서: 01_schema.sql → 02_seed_data.sql
-- DB: MariaDB 10.11+, utf8mb4
-- ============================================================

-- ============================================================
-- 1. 자재 마스터 (SAP 자재코드 기반)
-- ============================================================
CREATE TABLE IF NOT EXISTS aps_material (
    MATERIAL_ID     BIGINT          NOT NULL AUTO_INCREMENT COMMENT '자재 ID (PK)',
    MATERIAL_CODE   VARCHAR(40)     NOT NULL                COMMENT 'SAP 자재코드',
    MATERIAL_NAME   VARCHAR(200)    NOT NULL                COMMENT '자재명',
    ITEM_TYPE       CHAR(1)         NOT NULL                COMMENT '품목유형 (F=제품, H=반제품)',
    MACHINE_NO      CHAR(1)         NOT NULL                COMMENT '생산호기 (1/2/3)',
    PACKING_TYPE    CHAR(1)                                 COMMENT '포장방법 (A=Sheet속포장, B=Sheet벌크포장, NULL=Roll)',
    BASIS_WEIGHT    DECIMAL(6,2)    NOT NULL                COMMENT '평량 (g/m2)',
    PAPER_WIDTH     INT             NOT NULL                COMMENT '지폭 (mm)',
    PAPER_LENGTH    INT                                     COMMENT '지장 (mm)',
    IS_ACTIVE       TINYINT(1)      NOT NULL DEFAULT 1      COMMENT '활성 여부',
    CREATED_AT      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
    UPDATED_AT      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    SYNCED_AT       DATETIME                                COMMENT 'SAP 마지막 동기화일시',

    PRIMARY KEY (MATERIAL_ID),
    CONSTRAINT UK_APS_MATERIAL_CODE UNIQUE (MATERIAL_CODE),
    INDEX IDX_APS_MATERIAL_BWEIGHT (BASIS_WEIGHT),
    INDEX IDX_APS_MATERIAL_WIDTH   (PAPER_WIDTH),
    INDEX IDX_APS_MATERIAL_MACHINE (MACHINE_NO)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
  COMMENT='APS 자재 마스터 (SAP 연동)';


-- ============================================================
-- 2. 기계 마스터
-- ============================================================
CREATE TABLE IF NOT EXISTS aps_machine (
    MACHINE_ID      BIGINT          NOT NULL AUTO_INCREMENT COMMENT '기계 ID (PK)',
    MACHINE_NO      CHAR(1)         NOT NULL                COMMENT '호기 번호 (2/3)',
    MACHINE_NAME    VARCHAR(100)    NOT NULL                COMMENT '기계명',
    MAX_WIDTH       INT             NOT NULL                COMMENT '최대지폭 (mm)',
    MIN_WIDTH       INT             NOT NULL                COMMENT '최소지폭 (mm)',
    MAX_PLY_COUNT   INT             NOT NULL DEFAULT 4      COMMENT '최대 폭수',
    MIMI_WIDTH      INT             NOT NULL DEFAULT 30     COMMENT '배폭 생산 시 미미 (mm)',
    IS_ACTIVE       TINYINT(1)      NOT NULL DEFAULT 1      COMMENT '활성 여부',
    CREATED_AT      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
    UPDATED_AT      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',

    PRIMARY KEY (MACHINE_ID),
    CONSTRAINT UK_APS_MACHINE_NO UNIQUE (MACHINE_NO)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
  COMMENT='APS 기계 마스터 (호기 정보)';


-- ============================================================
-- 3. 기계별 평량 예외 조건
-- ============================================================
CREATE TABLE IF NOT EXISTS aps_machine_exception (
    EXCEPTION_ID    BIGINT          NOT NULL AUTO_INCREMENT COMMENT '예외 ID (PK)',
    MACHINE_ID      BIGINT          NOT NULL                COMMENT '기계 ID (FK)',
    BASIS_WEIGHT    DECIMAL(6,2)    NOT NULL                COMMENT '예외 적용 평량 (g/m2)',
    MAX_WIDTH       INT             NOT NULL                COMMENT '예외 최대지폭 (mm)',
    REMARK          VARCHAR(300)                            COMMENT '비고',
    CREATED_AT      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',

    PRIMARY KEY (EXCEPTION_ID),
    CONSTRAINT FK_APS_MACH_EX_MACHINE FOREIGN KEY (MACHINE_ID) REFERENCES aps_machine (MACHINE_ID),
    INDEX IDX_APS_MACH_EX_MACHINE (MACHINE_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
  COMMENT='APS 기계별 평량 예외 조건 (예: 3호기 300/500/550g → 3,410mm)';


-- ============================================================
-- 4. SAP 판매오더 헤더
-- ============================================================
CREATE TABLE IF NOT EXISTS aps_sales_order (
    ORDER_ID        BIGINT          NOT NULL AUTO_INCREMENT COMMENT '판매오더 ID (PK)',
    SAP_ORDER_NO    VARCHAR(20)     NOT NULL                COMMENT 'SAP 판매오더번호',
    ORDER_TYPE      VARCHAR(20)     NOT NULL                COMMENT '오더유형 (내수/수출/일본수출/특수지 등)',
    CUSTOMER_CODE   VARCHAR(20)                             COMMENT '고객코드',
    CUSTOMER_NAME   VARCHAR(200)                            COMMENT '고객명',
    ORDER_DATE      DATE            NOT NULL                COMMENT '오더일자',
    DUE_DATE        DATE                                    COMMENT '납기일자',
    MATERIAL_CODE   VARCHAR(40)     NOT NULL                COMMENT 'SAP 자재코드',
    MATERIAL_ID     BIGINT                                  COMMENT '자재 ID (FK, 동기화 후 설정)',
    BASIS_WEIGHT    DECIMAL(6,2)    NOT NULL                COMMENT '평량 (g/m2)',
    PAPER_WIDTH     INT             NOT NULL                COMMENT '지폭 (mm)',
    PAPER_LENGTH    INT                                     COMMENT '지장 (mm)',
    ORDER_QTY       DECIMAL(14,3)   NOT NULL                COMMENT '오더수량',
    ORDER_UNIT      VARCHAR(5)      NOT NULL DEFAULT 'TON'  COMMENT '수량단위 (TON/R)',
    ORDER_QTY_TON   DECIMAL(14,3)                           COMMENT '환산수량 (TON)',
    STATUS          VARCHAR(20)     NOT NULL DEFAULT 'OPEN' COMMENT '오더상태 (OPEN/ASSIGNED/COMPLETED)',
    IS_EXCLUDED     TINYINT(1)      NOT NULL DEFAULT 0      COMMENT '조합 제외 여부 (예외오더)',
    EXCLUDE_REASON  VARCHAR(300)                            COMMENT '제외 사유',
    REMARK          VARCHAR(500)                            COMMENT '비고',
    SYNCED_AT       DATETIME                                COMMENT 'SAP 동기화일시',
    CREATED_AT      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
    UPDATED_AT      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',

    PRIMARY KEY (ORDER_ID),
    CONSTRAINT UK_APS_SALES_ORDER_SAP UNIQUE (SAP_ORDER_NO),
    CONSTRAINT FK_APS_SO_MATERIAL FOREIGN KEY (MATERIAL_ID) REFERENCES aps_material (MATERIAL_ID),
    INDEX IDX_APS_SO_STATUS      (STATUS),
    INDEX IDX_APS_SO_MATERIAL    (MATERIAL_CODE),
    INDEX IDX_APS_SO_DUE_DATE    (DUE_DATE),
    INDEX IDX_APS_SO_BWEIGHT     (BASIS_WEIGHT)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
  COMMENT='APS SAP 판매오더 헤더';


-- ============================================================
-- 5. 지폭조합 시뮬레이션 헤더
-- ============================================================
CREATE TABLE IF NOT EXISTS aps_combination_simulation (
    SIMULATION_ID   BIGINT          NOT NULL AUTO_INCREMENT COMMENT '시뮬레이션 ID (PK)',
    SIMULATION_NO   VARCHAR(30)     NOT NULL                COMMENT '시뮬레이션 번호 (자동생성)',
    MACHINE_ID      BIGINT          NOT NULL                COMMENT '기계 ID (FK)',
    BASIS_WEIGHT    DECIMAL(6,2)    NOT NULL                COMMENT '평량 (g/m2)',
    PAPER_TYPE      VARCHAR(10)     NOT NULL                COMMENT '종이유형 (ROLL=원지, SHEET=시트)',
    TOTAL_WIDTH     INT             NOT NULL                COMMENT '합계지폭 (mm)',
    PLY_COUNT       INT             NOT NULL                COMMENT '폭수',
    JUMBO_ROLL_COUNT INT            NOT NULL DEFAULT 1      COMMENT '점보롤 수량',
    TOTAL_WEIGHT_TON DECIMAL(14,3)                          COMMENT '총 생산중량 (TON)',
    LOSS_MM         INT             NOT NULL DEFAULT 0      COMMENT 'Loss 지폭 (mm)',
    LOSS_PERCENT    DECIMAL(5,2)    NOT NULL DEFAULT 0.00   COMMENT 'Loss 비율 (%)',
    STATUS          VARCHAR(20)     NOT NULL DEFAULT 'DRAFT' COMMENT '상태 (DRAFT=초안/CONFIRMED=확정/CANCELLED=취소)',
    AI_ANALYSIS     LONGTEXT                                COMMENT 'AI 분석 결과 (JSON 또는 텍스트)',
    AI_PROMPT       TEXT                                    COMMENT 'AI 분석 요청 프롬프트',
    CONFIRMED_AT    DATETIME                                COMMENT '확정일시',
    CONFIRMED_BY    VARCHAR(50)                             COMMENT '확정자 ID',
    CANCELLED_AT    DATETIME                                COMMENT '취소일시',
    REMARK          VARCHAR(500)                            COMMENT '비고',
    CREATED_BY      VARCHAR(50)                             COMMENT '생성자 ID',
    CREATED_AT      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
    UPDATED_AT      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',

    PRIMARY KEY (SIMULATION_ID),
    CONSTRAINT UK_APS_SIM_NO UNIQUE (SIMULATION_NO),
    CONSTRAINT FK_APS_SIM_MACHINE FOREIGN KEY (MACHINE_ID) REFERENCES aps_machine (MACHINE_ID),
    INDEX IDX_APS_SIM_STATUS    (STATUS),
    INDEX IDX_APS_SIM_BWEIGHT   (BASIS_WEIGHT),
    INDEX IDX_APS_SIM_MACHINE   (MACHINE_ID),
    INDEX IDX_APS_SIM_CREATED   (CREATED_AT)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
  COMMENT='APS 지폭조합 시뮬레이션 헤더';


-- ============================================================
-- 6. 지폭조합 시뮬레이션 라인 (폭별 상세)
-- ============================================================
CREATE TABLE IF NOT EXISTS aps_combination_line (
    LINE_ID         BIGINT          NOT NULL AUTO_INCREMENT COMMENT '라인 ID (PK)',
    SIMULATION_ID   BIGINT          NOT NULL                COMMENT '시뮬레이션 ID (FK)',
    LINE_SEQ        INT             NOT NULL                COMMENT '라인 순번',
    ORDER_ID        BIGINT                                  COMMENT '판매오더 ID (FK)',
    SAP_ORDER_NO    VARCHAR(20)                             COMMENT 'SAP 판매오더번호',
    MATERIAL_CODE   VARCHAR(40)                             COMMENT 'SAP 자재코드',
    PAPER_WIDTH     INT             NOT NULL                COMMENT '지폭 (mm)',
    ASSIGNED_QTY    DECIMAL(14,3)   NOT NULL                COMMENT '배정수량 (TON)',
    IS_DOUBLE_PLY   TINYINT(1)      NOT NULL DEFAULT 0      COMMENT '배폭 여부',
    IS_MIN_ORDER_QTY TINYINT(1)     NOT NULL DEFAULT 0      COMMENT 'MOQ 이하 여부',
    LINE_TYPE       VARCHAR(20)     NOT NULL DEFAULT 'ORDER' COMMENT '라인 유형 (ORDER=일반오더/STOCK=재고대체/LOSS=손실)',
    REMARK          VARCHAR(300)                            COMMENT '비고',
    CREATED_AT      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',

    PRIMARY KEY (LINE_ID),
    CONSTRAINT FK_APS_LINE_SIM     FOREIGN KEY (SIMULATION_ID) REFERENCES aps_combination_simulation (SIMULATION_ID),
    CONSTRAINT FK_APS_LINE_ORDER   FOREIGN KEY (ORDER_ID)      REFERENCES aps_sales_order (ORDER_ID),
    INDEX IDX_APS_LINE_SIM   (SIMULATION_ID),
    INDEX IDX_APS_LINE_ORDER (ORDER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
  COMMENT='APS 지폭조합 시뮬레이션 라인 (폭별 상세)';


-- ============================================================
-- 7. 지폭조합 제약조건 설정
-- ============================================================
CREATE TABLE IF NOT EXISTS aps_constraint_config (
    CONFIG_ID       BIGINT          NOT NULL AUTO_INCREMENT COMMENT '설정 ID (PK)',
    CONFIG_KEY      VARCHAR(100)    NOT NULL                COMMENT '설정 키',
    CONFIG_VALUE    VARCHAR(500)    NOT NULL                COMMENT '설정 값',
    CONFIG_GROUP    VARCHAR(50)     NOT NULL DEFAULT 'GENERAL' COMMENT '설정 그룹 (GENERAL/MACHINE/EXCEPTION)',
    MACHINE_NO      CHAR(1)                                 COMMENT '적용 호기 (NULL=전체)',
    DATA_TYPE       VARCHAR(20)     NOT NULL DEFAULT 'STRING' COMMENT '데이터 타입 (STRING/INTEGER/DECIMAL/BOOLEAN)',
    DESCRIPTION     VARCHAR(300)                            COMMENT '설정 설명',
    IS_ACTIVE       TINYINT(1)      NOT NULL DEFAULT 1      COMMENT '활성 여부',
    CREATED_AT      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
    UPDATED_AT      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',

    PRIMARY KEY (CONFIG_ID),
    CONSTRAINT UK_APS_CONSTRAINT_KEY_MACHINE UNIQUE (CONFIG_KEY, MACHINE_NO),
    INDEX IDX_APS_CONSTRAINT_GROUP  (CONFIG_GROUP),
    INDEX IDX_APS_CONSTRAINT_ACTIVE (IS_ACTIVE)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
  COMMENT='APS 지폭조합 제약조건 설정';


-- ============================================================
-- 8. SAP 생산오더 전달 이력
-- ============================================================
CREATE TABLE IF NOT EXISTS aps_production_order (
    PROD_ORDER_ID   BIGINT          NOT NULL AUTO_INCREMENT COMMENT '생산오더 ID (PK)',
    SIMULATION_ID   BIGINT          NOT NULL                COMMENT '시뮬레이션 ID (FK)',
    SAP_PROD_ORDER  VARCHAR(20)                             COMMENT 'SAP 생산오더번호 (SAP 반환값)',
    MACHINE_ID      BIGINT          NOT NULL                COMMENT '기계 ID (FK)',
    MACHINE_NO      CHAR(1)         NOT NULL                COMMENT '호기 번호',
    BASIS_WEIGHT    DECIMAL(6,2)    NOT NULL                COMMENT '평량 (g/m2)',
    TOTAL_WIDTH     INT             NOT NULL                COMMENT '합계지폭 (mm)',
    PLY_COUNT       INT             NOT NULL                COMMENT '폭수',
    PLANNED_QTY_TON DECIMAL(14,3)   NOT NULL                COMMENT '계획수량 (TON)',
    SEND_STATUS     VARCHAR(20)     NOT NULL DEFAULT 'PENDING' COMMENT '전송상태 (PENDING/SUCCESS/FAILED)',
    SEND_REQUEST    LONGTEXT                                COMMENT 'SAP 전송 요청 데이터 (JSON)',
    SEND_RESPONSE   LONGTEXT                                COMMENT 'SAP 전송 응답 데이터 (JSON)',
    SENT_AT         DATETIME                                COMMENT 'SAP 전송일시',
    SENT_BY         VARCHAR(50)                             COMMENT '전송자 ID',
    ERROR_MSG       TEXT                                    COMMENT '오류 메시지',
    CREATED_AT      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
    UPDATED_AT      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',

    PRIMARY KEY (PROD_ORDER_ID),
    CONSTRAINT FK_APS_PO_SIM     FOREIGN KEY (SIMULATION_ID) REFERENCES aps_combination_simulation (SIMULATION_ID),
    CONSTRAINT FK_APS_PO_MACHINE FOREIGN KEY (MACHINE_ID)    REFERENCES aps_machine (MACHINE_ID),
    INDEX IDX_APS_PO_SIM     (SIMULATION_ID),
    INDEX IDX_APS_PO_STATUS  (SEND_STATUS),
    INDEX IDX_APS_PO_SENT_AT (SENT_AT)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
  COMMENT='APS SAP 생산오더 전달 이력';


-- ============================================================
-- 9. AI 분석 이력
-- ============================================================
CREATE TABLE IF NOT EXISTS aps_ai_analysis_log (
    LOG_ID          BIGINT          NOT NULL AUTO_INCREMENT COMMENT '로그 ID (PK)',
    SIMULATION_ID   BIGINT          NOT NULL                COMMENT '시뮬레이션 ID (FK)',
    PROMPT          TEXT            NOT NULL                COMMENT '사용자 입력 프롬프트',
    ANALYSIS_RESULT LONGTEXT        NOT NULL                COMMENT 'AI 분석 결과',
    MODEL_USED      VARCHAR(100)                            COMMENT '사용된 AI 모델명',
    TOKEN_USED      INT                                     COMMENT '사용된 토큰 수',
    ELAPSED_MS      INT                                     COMMENT '응답 시간 (ms)',
    REQUESTED_BY    VARCHAR(50)                             COMMENT '요청자 ID',
    CREATED_AT      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',

    PRIMARY KEY (LOG_ID),
    CONSTRAINT FK_APS_AI_SIM FOREIGN KEY (SIMULATION_ID) REFERENCES aps_combination_simulation (SIMULATION_ID),
    INDEX IDX_APS_AI_SIM     (SIMULATION_ID),
    INDEX IDX_APS_AI_CREATED (CREATED_AT)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
  COMMENT='APS AI 분석 요청/응답 이력';


-- ============================================================
-- 10. 거래처 마스터 (SAP BZPTN 연동 — VD:공급사 / CT:거래처)
-- PK: (PTNRKY, PTNRTY, OWNRKY)  ← SAP 원본 복합키 그대로 유지
-- ============================================================
CREATE TABLE IF NOT EXISTS aps_bzptn (
    -- ── PK / 식별 ───────────────────────────────────────────
    PTNRKY  VARCHAR(20)     NOT NULL                COMMENT '거래처코드',
    PTNRTY  VARCHAR(4)      NOT NULL                COMMENT '거래처구분(VD:공급사/CT:거래처)',
    OWNRKY  VARCHAR(10)     NOT NULL                COMMENT '화주',

    -- ── 기본 정보 ────────────────────────────────────────────
    DELMAK  VARCHAR(2)      NOT NULL DEFAULT ''     COMMENT '삭제여부',
    NAME01  VARCHAR(180)    NOT NULL DEFAULT ''     COMMENT '거래처명',
    NAME02  VARCHAR(180)    NOT NULL DEFAULT ''     COMMENT '대표자명',
    NAME03  VARCHAR(180)    NOT NULL DEFAULT ''     COMMENT '대표자명(2)',

    -- ── 주소 ─────────────────────────────────────────────────
    ADDR01  VARCHAR(200)    NOT NULL DEFAULT ''     COMMENT '주소1',
    ADDR02  VARCHAR(200)    NOT NULL DEFAULT ''     COMMENT '주소2',
    ADDR03  VARCHAR(200)    NOT NULL DEFAULT ''     COMMENT '도착지주소3',
    ADDR04  VARCHAR(200)    NOT NULL DEFAULT ''     COMMENT '도착지주소4',
    ADDR05  VARCHAR(200)    NOT NULL DEFAULT ''     COMMENT '도착지주소5',
    CITY01  VARCHAR(300)    NOT NULL DEFAULT ''     COMMENT 'City',
    REGN01  VARCHAR(12)     NOT NULL DEFAULT ''     COMMENT 'Region (State/Province/County)',
    POSTCD  VARCHAR(30)     NOT NULL DEFAULT ''     COMMENT '우편번호',
    NATNKY  VARCHAR(3)      NOT NULL DEFAULT ''     COMMENT 'Country key',

    -- ── 연락처 ───────────────────────────────────────────────
    TELN01  VARCHAR(50)     NOT NULL DEFAULT ''     COMMENT '전화번호',
    TELN02  VARCHAR(50)     NOT NULL DEFAULT ''     COMMENT '휴대폰번호',
    TELN03  VARCHAR(50)     NOT NULL DEFAULT ''     COMMENT '전화번호3',
    FAXTL1  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT '팩스번호',
    FAXTL2  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT '팩스번호2',

    -- ── 세금/사업자 ───────────────────────────────────────────
    TAXCD1  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT '세금코드1',
    TAXCD2  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT '세금코드2',
    VATREG  VARCHAR(30)     NOT NULL DEFAULT ''     COMMENT '사업자등록번호',

    -- ── PO Box ───────────────────────────────────────────────
    POBOX1  VARCHAR(10)     NOT NULL DEFAULT ''     COMMENT 'P.O. Box',
    POBPC1  VARCHAR(10)     NOT NULL DEFAULT ''     COMMENT 'P.O. Box postal code',

    -- ── 이메일 ───────────────────────────────────────────────
    EMAIL1  VARCHAR(120)    NOT NULL DEFAULT ''     COMMENT '이메일1',
    EMAIL2  VARCHAR(120)    NOT NULL DEFAULT ''     COMMENT '이메일2',

    -- ── 거래처 담당자 ──────────────────────────────────────────
    CTTN01  VARCHAR(120)    NOT NULL DEFAULT ''     COMMENT '거래처 담당자명',
    CTTT01  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT '거래처 담당자 휴대폰1',
    CTTT02  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT '거래처 담당자 휴대폰2',
    CTTM01  VARCHAR(60)     NOT NULL DEFAULT ''     COMMENT '거래처 담당자 이메일',

    -- ── 영업 담당자 ───────────────────────────────────────────
    SALN01  VARCHAR(120)    NOT NULL DEFAULT ''     COMMENT '영업 담당자 이메일',
    SALT01  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT '영업 담당자명',
    SALT02  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT '영업 담당자 휴대폰1',
    SALM01  VARCHAR(60)     NOT NULL DEFAULT ''     COMMENT '영업 담당자 휴대폰2',

    -- ── 기타 식별 ─────────────────────────────────────────────
    EXPTNK  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT 'External partner key',
    CUSTMR  VARCHAR(10)     NOT NULL DEFAULT ''     COMMENT 'WMS 고객코드',

    -- ── 그룹/플래그 (PTNG) ────────────────────────────────────
    PTNG01  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT '거래처 메모',
    PTNG02  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT 'B2C여부',
    PTNG03  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT '운임계산여부',
    PTNG04  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT '운송사',
    PTNG05  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT 'ERP 매출처',

    -- ── 거래처 분류 (PTNL) ────────────────────────────────────
    PTNL01  VARCHAR(90)     NOT NULL DEFAULT ''     COMMENT '공급처구분(원부자재/상품)',
    PTNL02  VARCHAR(90)     NOT NULL DEFAULT ''     COMMENT 'ERP창고코드(직영)',
    PTNL03  VARCHAR(90)     NOT NULL DEFAULT ''     COMMENT '업태',
    PTNL04  VARCHAR(90)     NOT NULL DEFAULT ''     COMMENT '업종',
    PTNL05  VARCHAR(90)     NOT NULL DEFAULT ''     COMMENT 'ERP유통구조',

    -- ── 무게 보정 ─────────────────────────────────────────────
    WTOPPM  DECIMAL(3,1)    NOT NULL DEFAULT 0      COMMENT 'Weight of period (+/-)',
    WTOPMU  DECIMAL(3,1)    NOT NULL DEFAULT 0      COMMENT 'Weight of period (×)',
    WTOPDV  DECIMAL(3,1)    NOT NULL DEFAULT 0      COMMENT 'Weight of period (/)',

    -- ── 제어 플래그 ───────────────────────────────────────────
    PROCHA  VARCHAR(1)      NOT NULL DEFAULT ''     COMMENT '발주불가능여부',

    -- ── 생성/수정 감사 ────────────────────────────────────────
    CREDAT  VARCHAR(8)      NOT NULL DEFAULT ''     COMMENT '생성일자 (YYYYMMDD)',
    CRETIM  VARCHAR(6)      NOT NULL DEFAULT ''     COMMENT '생성시간 (HHmmss)',
    CREUSR  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT '생성자',
    LMODAT  VARCHAR(8)      NOT NULL DEFAULT ''     COMMENT '수정일자 (YYYYMMDD)',
    LMOTIM  VARCHAR(6)      NOT NULL DEFAULT ''     COMMENT '수정시간 (HHmmss)',
    LMOUSR  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT '수정자',

    -- ── 시스템 지시자 ──────────────────────────────────────────
    INDBZL  VARCHAR(1)      NOT NULL DEFAULT ''     COMMENT 'Business logic indicator',
    INDARC  VARCHAR(1)      NOT NULL DEFAULT ''     COMMENT 'Archive indicator',
    UPDCHK  INT             NOT NULL DEFAULT 0      COMMENT 'Update check counter',

    -- ── 사업장 ────────────────────────────────────────────────
    DEPTID  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT '사업장ID',
    DNAME   VARCHAR(180)    NOT NULL DEFAULT ''     COMMENT '사업장명',
    USRID1  VARCHAR(20)     NOT NULL DEFAULT ''     COMMENT '영업자ID',

    -- ── LOT ───────────────────────────────────────────────────
    LOTCD   VARCHAR(2)      NOT NULL DEFAULT ''     COMMENT 'LOT번호 생성 코드(상품)',
    LOTCD2  VARCHAR(2)      NOT NULL DEFAULT ''     COMMENT 'LOT번호 생성 코드(원부자재)',

    -- ── APS 관리 컬럼 ─────────────────────────────────────────
    SYNCED_AT   DATETIME                            COMMENT 'RFC 마지막 동기화일시',
    CREATED_AT  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '로컬 생성일시',
    UPDATED_AT  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '로컬 수정일시',

    -- ── PK / Index ────────────────────────────────────────────
    PRIMARY KEY (PTNRKY, PTNRTY, OWNRKY),
    INDEX IDX_BZPTN_NAME01  (NAME01),
    INDEX IDX_BZPTN_PTNRTY  (PTNRTY),
    INDEX IDX_BZPTN_OWNRKY  (OWNRKY),
    INDEX IDX_BZPTN_DELMAK  (DELMAK),
    INDEX IDX_BZPTN_NATNKY  (NATNKY),
    INDEX IDX_BZPTN_SYNCED  (SYNCED_AT)

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
  COMMENT='거래처 마스터 (SAP BZPTN 연동 — VD:공급사/CT:거래처)';
