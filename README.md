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

## API (재조합 관련)
- `POST /klean-aps-api/pqs/sims/:pqsCode/recombine-candidates`
- `POST /klean-aps-api/pqs/sims/:pqsCode/recombine`
- `GET  /klean-aps-api/pqs/sims/:pqsCode/additional-orders`

## 데이터
- D1 테이블: `pqs_sim_header`, `pqs_sim_combo`, `pqs_sim_detail`, `pqs_var_history`, `mst_machine` 등
- 호기 제약은 `mst_machine` 행을 우선하고, 없으면 서버 기본값을 사용합니다.

## 개발 / 배포
```txt
npm install
NODE_OPTIONS="--max-old-space-size=2048" npx vite build
node --check dist/_worker.js && node --check public/static/pqs-ui.js
```
- 배포: `gsk hosted deploy` → 승인(`gsk hosted action_approve`) → `gsk hosted action_wait`
- hosted deploy는 D1/R2 바인딩만 지원합니다 (KV, cron `triggers` 불가).
- 마이그레이션: 빈 DB에서 `npx wrangler d1 migrations apply webapp-production --local`로 0002~0031 전체가 통과합니다.
  (0008을 원본 버전으로 복원해 0009 `ALTER`의 `duplicate column plant` 오류를 해소했습니다. 운영 DB 구조와 동일합니다.)
- 운영 DB의 `d1_migrations`에는 0031이 수동으로 기록돼 있고(컬럼은 사전 존재), `idx_sales_order_type_code` 인덱스를 추가했습니다.

## 미구현 / 다음 단계
- 잉여율 초과 후보 차단 옵션 (현재는 경고만)
- 재조합 모달의 브라우저 시각 검증 및 운영 데이터 기반 검증
- `src/pqs-ui.ts`는 오래된 사본이며 페이지에서 로드되지 않습니다 (`public/static/pqs-ui.js`가 실제 사용 파일).
