// ============================================================
// 자재코드 해독 (기계마스터 > 자재코드 해독 규칙)
//   계산에 쓰는 품목유형·호기·지종·평량·지폭·지장·포장은 모두 이 함수로 읽는다.
//   mst_material 은 계산에서 참조하지 않는다 (자재마스터 DB 변경과 무관하게 동작).
//
//   LEFT(1)    품목유형  F=제품 / H=반제품
//   MID(2,1)   생산호기
//   MID(3,3)   지종코드
//   MID(6,3)   평량 g/m²
//   MID(10,4)  지폭 mm
//   MID(14,4)  지장 mm (Roll = 0000)
//   RIGHT(1)   포장방법  A=속포장 / B=벌크 / 0=Roll
//   예) H3I11350-05950000 (Roll, 17자리) / F3I11350-06400940A (Sheet, 18자리)
// ============================================================

export type MatCodeInfo = {
  itemType: string
  machineNo: string      // '0'(호기 미지정)이면 ''
  paperTypeCode: string
  basisWeight: number
  paperWidth: number
  paperLength: number    // Roll 은 0
  packCode: 'A' | 'B' | '0'
  prodType: 'Ream' | 'Bulk' | 'Roll'
  isRoll: boolean
}

const PROD_TYPE = { A: 'Ream', B: 'Bulk', '0': 'Roll' } as const

/** 해독할 수 없으면 null (추정값을 만들지 않는다) */
export function parseMatCode(raw: unknown): MatCodeInfo | null {
  const code = String(raw ?? '').trim().toUpperCase()
  const m = /^([A-Z])(\d)([A-Z0-9]{3})(\d{3})[-_](\d{4})(\d{4})([AB0]?)$/.exec(code)
  if (!m) return null
  const basisWeight = Number(m[4])
  const paperWidth  = Number(m[5])
  const paperLength = Number(m[6])
  const packCode    = code.slice(-1)
  if (!basisWeight || !paperWidth) return null
  if (packCode !== 'A' && packCode !== 'B' && packCode !== '0') return null
  const isRoll = packCode === '0'
  // Roll 은 지장 0000, Sheet 는 지장 > 0 이어야 한다.
  // (포장코드가 빠진 시트 '...0940' 을 끝자리 0 때문에 Roll 로 오인하지 않기 위함)
  if (isRoll !== (paperLength === 0)) return null
  return {
    itemType: m[1], machineNo: m[2] === '0' ? '' : m[2], paperTypeCode: m[3],
    basisWeight, paperWidth, paperLength, packCode, prodType: PROD_TYPE[packCode], isRoll,
  }
}

/** 시트 1연(500매) 중량 kg = 평량(g/m²) × 지폭(mm) × 지장(mm) × 500 ÷ 1,000,000,000 */
export function calcSheetWeight(basisWeight: number, paperWidth: number, paperLength: number): number {
  return basisWeight * paperWidth * paperLength * 500 / 1_000_000_000
}

/**
 * sales_order 행 → 계산용 자재 속성.
 * 해독 실패 시 판매오더 자체 컬럼 값을 쓰고 matCodeError 로 알린다.
 */
export function resolveOrderMaterial(o: any) {
  const p = parseMatCode(o.mat_code)
  const attrs = p
    ? {
        machineNo: p.machineNo || o.machine_no, basisWeight: p.basisWeight, paperWidth: p.paperWidth,
        paperLength: p.paperLength, paperTypeCode: p.paperTypeCode,
        packCode: p.packCode as string | null, prodType: p.prodType as string | null,
        matCodeError: null as string | null,
      }
    : {
        machineNo: o.machine_no, basisWeight: o.basis_weight, paperWidth: o.paper_width,
        paperLength: 0, paperTypeCode: '',
        packCode: o.pack_code as string | null, prodType: o.prod_type as string | null,
        matCodeError: '자재코드 해독 불가: ' + (o.mat_code || '(없음)') as string | null,
      }
  // SAP 톤 수량이 없고 R(연) 단위면 1연 중량으로 환산
  let orderQtyTon = o.order_qty_ton
  const qR = Number(o.order_qty_r || 0)
  if (!orderQtyTon && qR > 0 && attrs.paperLength > 0) {
    orderQtyTon = calcSheetWeight(attrs.basisWeight, attrs.paperWidth, attrs.paperLength) * qR / 1000
  }
  return { ...attrs, orderQtyTon }
}
