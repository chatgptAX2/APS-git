# Klean APS / PQS (AI 도우미 · 생산수량 시뮬레이션)

## 개요
- **스택**: Hono + TypeScript + Cloudflare Workers/Pages + D1 (단일 `src/index.tsx`, 프런트 `public/static/pqs-ui.js`)
- **운영 URL**: https://4c0482ab-4880-44d5-94f7-f5c08c955a8b.vip.gensparksite.com (Genspark hosted deploy)
- **브랜치**: `main`

## PQS 업무 흐름
SAP 판매오더 생성 → APS 불러오기 → 판매오더 확정 → 지폭조합 시뮬레이션 → 지폭조합 확정 → 생산수량 시뮬레이션

- 확정된 지폭조합 시뮬레이션은 다시 열 수 없습니다.
- 구조: sim_code → pqs_code → 조합(#N) → 상세 라인
- 잉여율 목표: 0.2~0.5% (조합 전체 기준), 조합당 메터×롤 단일 공통값
- 판정식: `eq = (meter × mm_per_m / paperHeight / reams_per_unit) × pokCount × rollCount`, 허용오차 ±0.001

## 주요 기능 (현재 완료)
- AI 최적화 모드: `no_shortage` / `min_loss` / `max_surplus_rate`
- **추가 필요 오더** 표시: 계산에는 반영하지 않는 안내용 (자재코드, 평량, 길이, 필요 수량).
  SAP에서 오더를 작성한 뒤 판매오더 불러오기로 가져옵니다.
- **재조합 (같은 PQS 내 오더 이동/교환)**
  - 부족 오더를 같은 PQS의 다른 조합으로 이동하거나 다른 오더와 교환합니다.
  - 후보 조건: 호기·평량·조합유형 동일, 지종 호환.
  - 기계 제약 검사: 점보 최대폭(3호기 예외 평량 포함), 최대 폭수, 최소폭, 2호기 4폭 규정(630), 미미.
  - 부족 건수를 늘리지 않고 부족 합계를 줄이는 후보만 제시하며, 오더별 상위 5개를 보여줍니다.
  - 이동된 오더는 조합 공통 메터×롤로 초기화됩니다.
  - 변경 이력은 `pqs_var_history`에 `combo_move`로 기록되고, 확정본은 차단됩니다.
  - 후보가 없으면 거부 사유와 함께 추가 필요 오더를 안내합니다.
- **잉여율 초과 후보 정책 (결정)**: 잉여율 0.5% 초과 후보는 **경고만 표시하고 차단하지 않습니다.**
  후보 정렬에서 과잉 후보는 뒤로 밀립니다. 추후 필요 시 차단으로 전환할 수 있습니다
  (`_pqsRcbCandidates`의 `overSurplus` 판정 지점).

- **다중 지폭조합 세션 병합 (생산수량 시뮬레이션 생성)**
  - 생성 모달에서 확정된 지폭조합 세션(sim_code)을 **여러 건 선택**하면 하나의 PQS로 병합됩니다.
  - 조건: 조합유형(sheet/roll/mixed/exc)이 같아야 합니다 (UI에서 다른 유형은 선택 불가, 서버에서도 400).
  - 진행 중(DRAFT/SAVED) PQS에서 이미 사용 중인 세션은 선택할 수 없습니다 (UI '사용중' 표시, 서버 409).
  - 병합 시 조합은 PQS 내에서 1..N으로 재채번하고, 조합 키(`combo_key`)는 `세션코드#원본번호`로 세션별 고유합니다.
  - 재조합은 병합된 세션 간 조합에도 적용됩니다 (같은 호기·평량·조합유형 조건).
  - 지폭조합 확정 취소 시 해당 세션을 참조하는 진행 중 PQS(병합 PQS 포함)가 함께 삭제됩니다.
  - 헤더 `sim_code`는 대표(첫 번째) 세션, `sim_codes`는 전체 목록(쉼표 구분), 조합 `sim_code`는 소속 세션입니다.
  - 요청: `POST /klean-aps-api/pqs/sims/from-sim-session` `{ "simCodes": ["S-...", "S-..."] }` (단건 `simCode`도 호환)

## AI 도우미 - 생산변수 최적화 (미터수 1m 단위)
- 미터수 탐색/입력/적용 단위는 모두 **1m**입니다 (기존 100m 단위 → 변경).
- 탐색은 (롤수, 폭수조합)별로 각 오더 수량이 딱 맞는 미터수(경계점)의 ±1m와 범위 양끝만 평가합니다.
  부족/잉여 합이 미터수에 대해 구간별 선형이므로 1m 전수탐색과 같은 최적해이며(무작위 600건 비교 일치), 연산량은 줄었습니다.
- `max_surplus_rate`(잉여율 상한) 모드는 원래부터 1m 이진탐색입니다.
- `ai-apply`는 최적화 결과의 `meterVal`을 반올림 없이 그대로 `pqs_sim_combo.meter_val`에 저장합니다.
- 수동 입력 칸(`step`)도 1m 단위입니다.

## 지폭조합 수기등록 - 엑셀 붙여넣기 일괄 등록
- 위치: 지폭조합 수기등록 > 새 추가+ > 오더 검색 및 추가 (4행 입력 표)
- 사용법: 엑셀에서 `판매오더번호 | 항목번호` 2열(최대 4행)을 복사 후 입력표의 판매오더번호/항목번호 칸에 Ctrl+V
  - 입력표가 자동으로 채워지고(행 수 자동 조정, 배폭 x1) 바로 일괄 조회 & 추가가 실행됨 (저장은 [저장] 버튼으로 별도)
  - 제목행(첫 셀에 숫자가 없는 행)은 자동 제외, 빈 줄 무시, 따옴표/CRLF 처리
  - 한 번에 1개 조합, 최대 4항목: 데이터가 5행 이상이면 거부(토스트 안내), 오더번호/항목번호 형식 오류도 거부
  - 단일 값 붙여넣기·비고/배폭 칸 붙여넣기는 기존 동작 유지
- 구현: `mcBatchPaste` / `_mcParseExcelPaste` (src/index.tsx, 줄바꿈은 String.fromCharCode 사용)

## 오더유형 관리 - 분류 1 / 분류 2 구분

- **분류 1** (`mst_order_type.category1`): 내수 / 수출 구분. 신규 컬럼, 기본값 `내수`, 허용값 `내수`·`수출` (그 외 값은 API 400).
- **분류 2** (`mst_order_type.category`): 기존 분류값 유지 (밀롤창고적치 / 제지납기확정 / 수출).
- 마이그레이션 `0033_order_type_category1.sql`: 컬럼 추가 후 기존 데이터 백필 (ZEOM·ZEOR 및 `combo_group='export'`·`category='수출'` → `수출`, 나머지 `내수`).
- 화면: 오더유형 관리 목록에 `분류 1` / `분류 2` 컬럼 분리, 추가·수정 모달에 분류 1(내수/수출) 선택 추가.
- API: `GET/POST/PUT /klean-aps-api/master/order-types` 응답·요청에 `category1` 포함 (POST/PUT 미지정 시 `내수`).

## 자재 속성 = 자재코드 해독 (자재마스터 미참조)
- 계산에 쓰는 품목유형·호기·지종·평량·지폭·지장·포장은 판매오더의 자재코드에서 읽습니다 (`src/matcode.ts`의 `parseMatCode`).
  규칙은 기계마스터 화면의 `자재코드 해독 규칙`과 같습니다. 화면의 규칙표는 안내용이며, 규칙이 바뀌면 `src/matcode.ts`를 수정해야 합니다.
- `mst_material`은 자재마스터 조회 화면에서만 사용합니다. 자재마스터 DB를 바꾸거나 비워도 조합·생산수량 계산 결과는 같습니다.
- Roll/Sheet 구분은 끝자리(0=Roll, A=속포장, B=벌크)로 합니다. Roll은 지장 0000, Sheet는 지장 > 0이어야 합니다.
- 시트 R(연) → 중량: `평량 × 지폭 × 지장 × 500 ÷ 1,000,000,000` (kg/연, `calcSheetWeight`). 기존 `conv_kg`(kg 단위 반올림값)는 쓰지 않습니다.
- 해독할 수 없는 코드는 판매오더 컬럼 값으로 계산하고 응답에 `matCodeError`를 넣으며, 시뮬레이션 실행 시 화면에 경고합니다.
- 코어 인치는 자재코드에 없으므로 `sales_order.core_inch`를 사용합니다 (없으면 12인치).

## API (재조합 관련)
- `POST /klean-aps-api/pqs/sims/:pqsCode/recombine-candidates`
- `POST /klean-aps-api/pqs/sims/:pqsCode/recombine`
- `GET  /klean-aps-api/pqs/sims/:pqsCode/additional-orders`

## 데이터
- D1 테이블: `pqs_sim_header`, `pqs_sim_combo`, `pqs_sim_detail`, `pqs_var_history`, `mst_machine` 등
- 호기 제약은 `mst_machine` 행을 우선하고, 없으면 서버 기본값을 사용합니다.

## 판매오더(sales_order) SAP 컬럼 확장 (32 → 53 컬럼)
- 기존 32컬럼은 그대로 두고 SAP RFC(ZSDAPS_001) 필드명(소문자) 기준으로 21컬럼을 추가했습니다 (`migrations/0034_sales_order_sap_columns.sql`).
  `bmeng, kursk, lgort, lifsk, kmein, vstel, vtweg, netwr, netwr_ap, spart, lfsta, lfsta_bez, vkbur, vkorg, vrkme, wadat, awahr, vbtyp, erdat, erzet, zzremark`
- 기존 182건은 `8월 판매오더_내수.xlsx` 값으로 (sap_order_no + sap_item_no) 기준 백필합니다 (`0035_sales_order_sap_backfill.sql`, UPDATE만 수행 / 멱등 / 삭제 없음).
- 엑셀의 `영업처주소`는 RFC에 없는 필드이며 사용하지 않으므로 저장하지 않습니다.
- 엑셀 `정가` 2개 = NETWR(오더 합계) / NETWR_AP(품목별), `상태` 2개 = LFSTA / LFSTA_BEZ. 날짜는 YYYY-MM-DD, 시간은 HH:MM:SS로 정규화.
- API: `GET /klean-aps-api/sales-orders` 응답에 21개 필드를 camelCase로 추가했습니다 (`bmeng, kursk, lgort, lifsk, kmein, vstel, vtweg, netwr, netwrAp, spart, lfsta, lfstaBez, vkbur, vkorg, vrkme, wadat, awahr, vbtyp, erdat, erzet, zzremark`). 값이 없으면 `null`. 기존 필드/시뮬레이션 코드는 그대로입니다.
- 화면: `판매오더 조회` 테이블 오른쪽에 SAP 컬럼 21개를 추가했습니다. 기본은 숨김이고, 카드 헤더의 `SAP 컬럼 보기` 버튼으로 표시/숨김합니다. CSV 내보내기에도 21컬럼이 포함됩니다.

## 지폭조합 조회 - 오더생성 버튼 제거
- 지폭조합 조회 상단의 `오더생성` 버튼을 제거했습니다. SAP API/RFC 미개발 상태에서 누르면 "SAP전송" 표시만 붙고 되돌릴 수 없었기 때문입니다.
- 지금은 `확정취소` 버튼만 남아 있습니다. (SAP 전송 표시가 있는 세션은 기존 규칙대로 확정취소 불가)
- `shSendOrder()` 함수와 `PATCH /klean-aps-api/sim-sessions/:code/send`, `POST /klean-aps-api/jumbo-orders` API는 코드에 남아 있습니다 (화면에서 호출하지 않음). SAP 연동 개발 시 버튼을 다시 연결합니다.

## 개발 / 배포
```txt
npm install
NODE_OPTIONS="--max-old-space-size=2048" npx vite build
node --check dist/_worker.js && node --check public/static/pqs-ui.js
```
- 배포: `gsk hosted deploy` → 승인(`gsk hosted action_approve`) → `gsk hosted action_wait`
- hosted deploy는 D1/R2 바인딩만 지원합니다 (KV, cron `triggers` 불가).
- 마이그레이션: 빈 DB에서 `npx wrangler d1 migrations apply webapp-production --local`로 0002~0035 전체가 통과합니다.
  (0008을 원본 버전으로 복원해 0009 `ALTER`의 `duplicate column plant` 오류를 해소했습니다. 운영 DB 구조와 동일합니다.)
- 0032(`pqs_multi_session`): `pqs_sim_combo.sim_code`(combo_key로 백필), `pqs_sim_header.sim_codes`(sim_code로 백필) 추가 — ADD COLUMN/백필만 수행하며 데이터 삭제 없음.
- PQS 코드 채번은 `MAX(일련번호)+1`입니다 (같은 날 중간 번호 삭제 후 UNIQUE 충돌 방지).
- 운영 DB의 `d1_migrations`에는 0031이 수동으로 기록돼 있고(컬럼은 사전 존재), `idx_sales_order_type_code` 인덱스를 추가했습니다.

## 미구현 / 다음 단계
- 잉여율 초과 후보 차단 옵션 (현재는 경고만)
- 재조합 모달의 브라우저 시각 검증 및 운영 데이터 기반 검증
- `src/pqs-ui.ts`는 오래된 사본이며 페이지에서 로드되지 않습니다 (`public/static/pqs-ui.js`가 실제 사용 파일).
