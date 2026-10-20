// ══════════════════════════════════════════════════════════════
// 제약조건 설정 > 생산수량 계산식 마스터 (PQS Formula)
// ══════════════════════════════════════════════════════════════

// 검증 케이스 정의 (Sheet 조합)
const _PQS_VERIFY_CASES = [
  { seonCode:'#1', E:940,  F:100, H:2, I:7000, J:2, expectK:59.57, expectL:-40.43 },
  { seonCode:'#2', E:500,  F:50,  H:1, I:7000, J:2, expectK:56.00, expectL:6.00 },
  { seonCode:'#3', E:700,  F:80,  H:2, I:7000, J:2, expectK:80.00, expectL:0.00 },
  { seonCode:'#4', E:940,  F:70,  H:2, I:5000, J:3, expectK:63.83, expectL:-6.17 },
  { seonCode:'#5', E:500,  F:50,  H:1, I:5000, J:3, expectK:60.00, expectL:10.00 },
  { seonCode:'#6', E:700,  F:80,  H:2, I:5000, J:3, expectK:85.71, expectL:5.71 },
]

async function pqsLoadFormulas() {
  const tbody = document.getElementById('pqs-formula-tbody')
  const cov   = document.getElementById('pqs-formula-coverage')
  if (tbody) tbody.innerHTML = '<tr><td colspan="9" class="empty-state">로딩 중...</td></tr>'
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/formulas')
    const data = await res.json()
    if (!data.success) { if(tbody) tbody.innerHTML='<tr><td colspan="9" class="empty-state">조회 실패</td></tr>'; return }
    const formulas = data.formulas || []
    const types = ['sheet','roll','mixed','exc']
    const typeLabel = { sheet:'Sheet 조합', roll:'Roll 조합', mixed:'Roll+Sheet', exc:'예외조합' }

    // Coverage 배지
    if (cov) {
      cov.innerHTML = types.map(t => {
        const active = formulas.find((f:any) => f.comboType===t && f.isActive)
        const covColor  = active ? '#10b981' : '#f87171'
        const covBg     = active ? '#052e1c' : '#3b0f0f'
        const covBorder = active ? '#10b98155' : '#ef444455'
        return '<span style="padding:3px 10px;border-radius:12px;font-size:11px;font-weight:700;background:' + covBg + ';color:' + covColor + ';border:1px solid ' + covBorder + ';">' +
          typeLabel[t] + ' ' + (active ? '✓ v' + active.version : '✗ 미등록') +
          '</span>'
      }).join('')
    }

    if (!formulas.length) {
      if(tbody) tbody.innerHTML='<tr><td colspan="9" class="empty-state">등록된 계산식 없음</td></tr>'; return
    }
    if (tbody) tbody.innerHTML = formulas.map((f:any) => {
      const c = f.constants||{}
      const constStr = '\uC5F0\uB2F9\uB9E4\uC218:' + (c.reams_per_unit||'-') + ' / \uD658\uC0B0:' + (c.mm_per_m||'-') + ' / \uBBF8\uBBF8:' + (c.mimi_mm||'-') + 'mm'
      const activeBadge = f.isActive
        ? '<span style="padding:1px 7px;border-radius:8px;font-size:10px;font-weight:700;background:#052e1c;color:#34d399;border:1px solid #34d39955;">활성</span>'
        : '<span style="padding:1px 7px;border-radius:8px;font-size:10px;font-weight:700;background:#1f2937;color:#6b7280;border:1px solid #374151;">비활성</span>'
      return `<tr>
        <td class="center" style="color:var(--text-faint);">${f.id}</td>
        <td class="center">${_pqsComboTypeBadge(f.comboType)}</td>
        <td><b style="color:var(--text);">${f.formulaName||''}</b></td>
        <td style="font-family:monospace;font-size:11px;color:#38bdf8;">${f.formulaExpr||''}</td>
        <td style="font-size:10px;color:var(--text-faint);">${constStr}</td>
        <td class="center"><b>v${f.version||1}</b></td>
        <td style="font-size:11px;">${f.validFrom||''}</td>
        <td class="center">${activeBadge}</td>
        <td class="center">
          <button onclick="pqsOpenFormulaEdit(${f.id})" style="padding:2px 8px;font-size:10px;border-radius:4px;border:1px solid var(--border);background:var(--bg-input);color:var(--text-muted);cursor:pointer;">
            <i class="fas fa-edit"></i>
          </button>
        </td>
      </tr>`
    }).join('')
  } catch(e) { if(tbody) tbody.innerHTML='<tr><td colspan="9" class="empty-state">오류: '+e.message+'</td></tr>' }
}

var _pqsFormulas_cache: any[] = []
async function pqsOpenFormulaEdit(id?: number) {
  const modal = document.getElementById('pqs-formula-modal')
  if (modal) modal.style.display='flex'
  const title = document.getElementById('pqs-formula-modal-title')
  const dateInp = document.getElementById('pqs-formula-valid-from') as HTMLInputElement
  if (dateInp) dateInp.value = new Date().toISOString().substring(0,10)

  if (!id) {
    // 신규
    if (title) title.textContent='계산식 신규 등록';
    (document.getElementById('pqs-formula-edit-id') as HTMLInputElement).value = '';
    (document.getElementById('pqs-formula-combo-type') as HTMLSelectElement).value = 'sheet';
    (document.getElementById('pqs-formula-name') as HTMLInputElement).value = '';
    (document.getElementById('pqs-formula-expr') as HTMLInputElement).value = '(I * mm_per_m / E / reams_per_unit) * H * J';
    (document.getElementById('pqs-formula-const-rpu') as HTMLInputElement).value = '500';
    (document.getElementById('pqs-formula-const-mpm') as HTMLInputElement).value = '1000';
    (document.getElementById('pqs-formula-const-mimi') as HTMLInputElement).value = '30';
    (document.getElementById('pqs-formula-decimal') as HTMLInputElement).value = '2';
    (document.getElementById('pqs-formula-note') as HTMLInputElement).value = '';
  } else {
    if (title) title.textContent='계산식 수정 (새 버전 등록)';
    // 기존 데이터 로드
    try {
      const res = await fetch(API + '/klean-aps-api/pqs/formulas')
      const data = await res.json()
      const f = (data.formulas||[]).find((x:any) => x.id === id)
      if (f) {
        (document.getElementById('pqs-formula-edit-id') as HTMLInputElement).value = String(id);
        (document.getElementById('pqs-formula-combo-type') as HTMLSelectElement).value = f.comboType||'sheet';
        (document.getElementById('pqs-formula-name') as HTMLInputElement).value = f.formulaName||'';
        (document.getElementById('pqs-formula-expr') as HTMLInputElement).value = f.formulaExpr||'';
        const c = f.constants||{};
        (document.getElementById('pqs-formula-const-rpu') as HTMLInputElement).value = String(c.reams_per_unit||500);
        (document.getElementById('pqs-formula-const-mpm') as HTMLInputElement).value = String(c.mm_per_m||1000);
        (document.getElementById('pqs-formula-const-mimi') as HTMLInputElement).value = String(c.mimi_mm||30);
        (document.getElementById('pqs-formula-decimal') as HTMLInputElement).value = String(f.decimalPlaces||2);
        (document.getElementById('pqs-formula-note') as HTMLInputElement).value = f.note||'';
      }
    } catch(e) {}
  }
  const prevEl = document.getElementById('pqs-formula-preview-result')
  if (prevEl) prevEl.innerHTML = ''
}
function pqsCloseFormulaModal() {
  const modal = document.getElementById('pqs-formula-modal')
  if (modal) modal.style.display='none'
}

// 검증 케이스 실행
function pqsVerifyFormula() {
  const rpu  = Number((document.getElementById('pqs-formula-const-rpu') as HTMLInputElement).value || 500)
  const mpm  = Number((document.getElementById('pqs-formula-const-mpm') as HTMLInputElement).value || 1000)
  const dp   = Number((document.getElementById('pqs-formula-decimal') as HTMLInputElement).value || 2)
  const consts = { reams_per_unit: rpu, mm_per_m: mpm }
  const prevEl = document.getElementById('pqs-formula-preview-result')
  if (!prevEl) return
  const rows = _PQS_VERIFY_CASES.map(c => {
    const eq = (c.I * mpm / c.E / rpu) * c.H * c.J
    const lq = eq - c.F
    const pass = Math.abs(eq - c.expectK) < 0.01 && Math.abs(lq - c.expectL) < 0.01
    const color = pass ? '#34d399' : '#f87171'
    return `<tr>
      <td style="color:var(--text-faint);">${c.seonCode}</td>
      <td class="num">${c.E}</td><td class="num">${c.F}</td><td class="num">${c.H}</td>
      <td class="num">${c.I.toLocaleString()}</td><td class="num">${c.J}</td>
      <td class="num" style="color:#38bdf8;font-weight:700;">${eq.toFixed(dp)}</td>
      <td class="num" style="color:${lq<0?'#f87171':'#34d399'};">${lq.toFixed(dp)}</td>
      <td class="num" style="color:var(--text-faint);">${c.expectK.toFixed(dp)}</td>
      <td class="center" style="color:${color};font-weight:700;">${pass?'✓ 일치':'✗ 불일치'}</td>
    </tr>`
  }).join('')
  const allPass = _PQS_VERIFY_CASES.every(c => {
    const eq = (c.I * mpm / c.E / rpu) * c.H * c.J
    const lq = eq - c.F
    return Math.abs(eq - c.expectK) < 0.01 && Math.abs(lq - c.expectL) < 0.01
  })
  prevEl.innerHTML = `
    <div style="margin-bottom:6px;font-weight:700;color:${allPass?'#34d399':'#f87171'};">
      ${allPass?'✓ 6건 모두 일치 — 저장 가능':'✗ 불일치 케이스 존재 — 상수값을 확인하세요'}
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:10px;">
      <thead style="color:var(--text-faint);">
        <tr><td>코드</td><td>E(지장)</td><td>F(오더수량)</td><td>H(폭수)</td><td>I(미터수)</td><td>J(롤수)</td>
            <td style="color:#38bdf8;">K(산출)</td><td>L(부족)</td><td style="color:var(--text-faint);">K(기대)</td><td>검증</td></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `
}

async function pqsSaveFormula() {
  const ct   = (document.getElementById('pqs-formula-combo-type') as HTMLSelectElement).value
  const name = (document.getElementById('pqs-formula-name') as HTMLInputElement).value.trim()
  const expr = (document.getElementById('pqs-formula-expr') as HTMLInputElement).value.trim()
  const rpu  = Number((document.getElementById('pqs-formula-const-rpu') as HTMLInputElement).value)
  const mpm  = Number((document.getElementById('pqs-formula-const-mpm') as HTMLInputElement).value)
  const mimi = Number((document.getElementById('pqs-formula-const-mimi') as HTMLInputElement).value)
  const dp   = Number((document.getElementById('pqs-formula-decimal') as HTMLInputElement).value)
  const vf   = (document.getElementById('pqs-formula-valid-from') as HTMLInputElement).value
  const note = (document.getElementById('pqs-formula-note') as HTMLInputElement).value
  if (!name) { toast('계산식명을 입력하세요', 'err'); return }
  if (!expr) { toast('계산식을 입력하세요', 'err');  return }
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/formulas', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({
        comboType: ct, formulaName: name, formulaExpr: expr,
        variables: ['E','F','H','I','J'],
        constants: { reams_per_unit: rpu, mm_per_m: mpm, mimi_mm: mimi },
        decimalPlaces: dp, validFrom: vf, note,
      })
    })
    const data = await res.json()
    if (!data.success) { toast('저장 실패: ' + data.message, 'err'); return }
    toast('계산식 등록 완료 (v' + (data.formula?.version||1) + ')', 'ok')
    pqsCloseFormulaModal()
    pqsLoadFormulas()
  } catch(e:any) { toast('오류: ' + e.message, 'err') }
}

// ══════════════════════════════════════════════════════════════
// 생산수량 시뮬레이션 (PQS) — 프론트엔드
// ══════════════════════════════════════════════════════════════

var _pqsViewTab       = 'card'  // 'card' | 'hd'
var _pqsComboTypeFilter = ''
var _pqsAllSims       = []
var _pqsCurrentCode   = ''       // 현재 편집 패널에 열린 pqsCode
var _pqsCurrentData   = null     // { header, details, history }
var _pqsHdCurrentCode = ''

// ── 조합유형 뱃지 (지폭조합 조회와 동일 스타일) ──────────────────
function _pqsComboTypeBadge(ct) {
  const map = {
    roll : { bg:'#172554', border:'#3b82f6', text:'#93c5fd', label:'Roll 조합' },
    sheet: { bg:'#2d1657', border:'#7c3aed', text:'#a78bfa', label:'Sheet 조합' },
    mixed: { bg:'#052e16', border:'#16a34a', text:'#4ade80', label:'Roll+Sheet' },
    exc  : { bg:'#292100', border:'#d97706', text:'#fbbf24', label:'예외조합' },
  }
  const s = map[ct] || { bg:'#1f2937', border:'#6b7280', text:'#9ca3af', label: ct||'?' }
  return `<span style="display:inline-block;padding:1px 7px;border-radius:8px;font-size:10px;font-weight:700;border:1px solid ${s.border};background:${s.bg};color:${s.text};">${s.label}</span>`
}

// ── 판정 뱃지 ─────────────────────────────────────────────────
function _pqsJudgmentBadge(j) {
  if (j === 'shortage') return '<span style="display:inline-block;padding:1px 7px;border-radius:8px;font-size:10px;font-weight:700;background:#3b0f0f;color:#f87171;border:1px solid #ef444455;">부족</span>'
  if (j === 'surplus')  return '<span style="display:inline-block;padding:1px 7px;border-radius:8px;font-size:10px;font-weight:700;background:#052e1c;color:#34d399;border:1px solid #34d39955;">잉여</span>'
  return '<span style="display:inline-block;padding:1px 7px;border-radius:8px;font-size:10px;font-weight:700;background:#1e3a5f;color:#93c5fd;border:1px solid #3b82f655;">일치</span>'
}

// ── 상태 뱃지 ─────────────────────────────────────────────────
function _pqsStatusBadge(st) {
  if (st === 'CONFIRMED') return '<span style="padding:2px 8px;border-radius:8px;font-size:10px;font-weight:700;background:#052e1c;color:#34d399;border:1px solid #34d39955;">확정</span>'
  if (st === 'SAVED')     return '<span style="padding:2px 8px;border-radius:8px;font-size:10px;font-weight:700;background:#1e3a5f;color:#93c5fd;border:1px solid #3b82f655;">저장</span>'
  return '<span style="padding:2px 8px;border-radius:8px;font-size:10px;font-weight:700;background:#292100;color:#fbbf24;border:1px solid #d9770655;">작성중</span>'
}

// ── 초기 로드 ─────────────────────────────────────────────────
async function loadProdQtySim() {
  await pqsLoadSims()
}

// ── 목록 조회 ─────────────────────────────────────────────────
async function pqsLoadSims() {
  try {
    const ct = _pqsComboTypeFilter
    const url = API + '/klean-aps-api/pqs/sims' + (ct ? '?comboType=' + ct : '')
    const res  = await fetch(url)
    const data = await res.json()
    if (!data.success) { toast('PQS 목록 조회 실패: ' + data.message, 'err'); return }
    _pqsAllSims = data.sims || []
    if (_pqsViewTab === 'card') pqsRenderCardView()
    else pqsRenderHdList()
    const info = document.getElementById('pqs-list-info')
    if (info) info.textContent = _pqsAllSims.length + '건'
  } catch(e) { toast('PQS 조회 오류: ' + e.message, 'err') }
}

// ── 조합유형 라디오 ───────────────────────────────────────────
function pqsOnComboTypeRadio(val) {
  _pqsComboTypeFilter = val
  const labels = {
    ''    : 'pqs-ctr-all-lbl',
    'roll': 'pqs-ctr-roll-lbl',
    'sheet':'pqs-ctr-sheet-lbl',
    'mixed':'pqs-ctr-mixed-lbl',
    'exc' : 'pqs-ctr-exc-lbl',
  }
  Object.entries(labels).forEach(([v, lid]) => {
    const el = document.getElementById(lid)
    if (!el) return
    if (v === val) {
      el.style.background = '#052e1c'; el.style.borderColor = '#10b981'; el.style.color = '#34d399'
    } else {
      el.style.background = 'var(--bg-input)'; el.style.borderColor = '#6b7280'; el.style.color = '#9ca3af'
    }
  })
  pqsLoadSims()
}

// ── 뷰 탭 전환 ───────────────────────────────────────────────
function pqsSwitchViewTab(tab) {
  _pqsViewTab = tab
  const cardBtn = document.getElementById('pqs-vtab-card')
  const hdBtn   = document.getElementById('pqs-vtab-hd')
  const cardP   = document.getElementById('pqs-panel-card')
  const hdP     = document.getElementById('pqs-panel-hd')
  if (tab === 'card') {
    if (cardBtn) { cardBtn.style.borderColor='#10b981'; cardBtn.style.background='#052e1c'; cardBtn.style.color='#10b981' }
    if (hdBtn)   { hdBtn.style.borderColor='var(--border)'; hdBtn.style.background='var(--bg-base)'; hdBtn.style.color='var(--text-muted)' }
    if (cardP) cardP.style.display='flex'
    if (hdP)   hdP.style.display='none'
    pqsRenderCardView()
  } else {
    if (hdBtn)   { hdBtn.style.borderColor='#10b981'; hdBtn.style.background='#052e1c'; hdBtn.style.color='#10b981' }
    if (cardBtn) { cardBtn.style.borderColor='var(--border)'; cardBtn.style.background='var(--bg-base)'; cardBtn.style.color='var(--text-muted)' }
    if (hdP)   hdP.style.display='flex'
    if (cardP) cardP.style.display='none'
    pqsRenderHdList()
  }
}

// ── 카드형 뷰 렌더링 ─────────────────────────────────────────
function pqsRenderCardView() {
  const panel = document.getElementById('pqs-panel-card')
  if (!panel) return
  if (!_pqsAllSims.length) {
    const ctLabel = { roll:'Roll 조합', sheet:'Sheet 조합', mixed:'Roll+Sheet 조합', exc:'예외조합' }[_pqsComboTypeFilter]
    panel.innerHTML = '<div style="color:var(--text-faint);text-align:center;padding:60px 0;font-size:13px;">'
      + (_pqsComboTypeFilter
        ? '<i class="fas fa-filter" style="font-size:22px;display:block;margin-bottom:8px;color:#10b981;"></i><b>' + ctLabel + '</b>에 해당하는 생산수량 시뮬레이션이 없습니다.'
        : '<i class="fas fa-plus-circle" style="font-size:24px;margin-bottom:8px;display:block;color:#10b981;"></i><b>[지폭조합에서 불러오기]</b> 버튼으로 시뮬레이션을 시작하세요.<br><small style="color:var(--text-faint);">확정된 Sheet 조합 데이터를 불러와 생산수량을 산출합니다.</small>')
      + '</div>'
    return
  }
  panel.innerHTML = _pqsAllSims.map(h => {
    const shortBadge = h.shortageCount > 0
      ? `<span style="padding:2px 8px;border-radius:8px;font-size:10px;font-weight:700;background:#3b0f0f;color:#f87171;border:1px solid #ef444455;">부족 ${h.shortageCount}건</span>`
      : ''
    const manualBadge = (h.isManualMeter || h.isManualRoll)
      ? '<span style="padding:2px 6px;border-radius:8px;font-size:10px;font-weight:700;background:#2e1065;color:#a78bfa;border:1px solid #7c3aed55;">수동수정</span>'
      : ''
    const recomboBadge = h.isRecombo
      ? '<span style="padding:2px 6px;border-radius:8px;font-size:10px;font-weight:700;background:#292100;color:#fbbf24;border:1px solid #d9770655;">재조합</span>'
      : ''
    const shortageVal = (h.totalShortage||0)
    const shortStr = shortageVal < -0.001
      ? `<span style="color:#f87171;font-weight:700;">${shortageVal.toFixed(2)} R</span>`
      : shortageVal > 0.001
        ? `<span style="color:#34d399;font-weight:700;">+${shortageVal.toFixed(2)} R</span>`
        : `<span style="color:#93c5fd;font-weight:700;">0.00 R</span>`
    return `<div onclick="pqsOpenEdit('${h.pqsCode}')" style="padding:12px 16px;border-radius:8px;border:1px solid var(--border);background:var(--bg-card);cursor:pointer;transition:border-color .15s;${h.shortageCount>0?'border-color:#ef444455;':''}"
      onmouseenter="this.style.borderColor='#10b981'" onmouseleave="this.style.borderColor='${h.shortageCount>0?'#ef444455':'var(--border)'}'">
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
        <b style="color:#10b981;font-size:13px;">${h.pqsCode}</b>
        ${_pqsComboTypeBadge(h.comboType)}
        ${_pqsStatusBadge(h.status)}
        ${shortBadge}${manualBadge}${recomboBadge}
        <div style="flex:1;"></div>
        <span style="font-size:11px;color:var(--text-faint);">${h.createdAt||''}</span>
      </div>
      <div style="display:flex;gap:16px;font-size:11px;color:var(--text-faint);flex-wrap:wrap;">
        <span>참조: <b style="color:var(--text);font-size:10px;">${h.simCode||''}</b></span>
        <span>호기 <b style="color:var(--text);">${h.machineNo||''}</b></span>
        <span>평량 <b style="color:var(--text);">${h.basisWeight||0}g</b></span>
        <span>미터수 <b style="color:#38bdf8;">${(h.meterVal||0).toLocaleString()}m${h.isManualMeter?'<span style="font-size:9px;color:#a78bfa;margin-left:2px;">수동</span>':''}</b></span>
        <span>반영롤수 <b style="color:#38bdf8;">${h.rollCount||1}롤${h.isManualRoll?'<span style="font-size:9px;color:#a78bfa;margin-left:2px;">수동</span>':''}</b></span>
        <span>오더 <b style="color:var(--text);">${h.orderCount||0}건</b></span>
        <span>예상수량 합 <b style="color:#38bdf8;">${(h.totalExpectedQty||0).toFixed(2)} R</b></span>
        <span>부족수량 합 ${shortStr}</span>
        <span>
          <span style="color:#f87171;">부족${h.shortageCount||0}</span> /
          <span style="color:#34d399;">잉여${h.surplusCount||0}</span> /
          <span style="color:#93c5fd;">일치${h.exactCount||0}</span>
        </span>
      </div>
    </div>`
  }).join('')
}

// ── HD형 뷰 ──────────────────────────────────────────────────
function pqsRenderHdList() {
  const listEl = document.getElementById('pqs-hd-list')
  const countEl= document.getElementById('pqs-hd-count')
  if (!listEl) return
  if (countEl) countEl.textContent = _pqsAllSims.length + '건'
  listEl.innerHTML = _pqsAllSims.map(h => {
    const isActive = h.pqsCode === _pqsHdCurrentCode
    const shortCls = h.shortageCount > 0 ? 'border-left:3px solid #ef4444;' : 'border-left:3px solid transparent;'
    return `<div id="pqs-hd-item-${h.pqsCode}" onclick="pqsHdSelect('${h.pqsCode}')"
      style="padding:10px 12px;cursor:pointer;border-bottom:1px solid var(--border);${shortCls}${isActive?'background:#052e1c;':''}"
      onmouseenter="this.style.background='#0a2e1c'" onmouseleave="this.style.background='${isActive?'#052e1c':'var(--bg-base)'}'">
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
        <span style="font-size:11px;font-weight:700;color:#10b981;">${h.pqsCode}</span>
        ${_pqsStatusBadge(h.status)}
      </div>
      <div style="font-size:10px;color:var(--text-faint);">
        ${_pqsComboTypeBadge(h.comboType)}
        ${h.shortageCount>0?'<span style="margin-left:4px;color:#f87171;font-weight:700;">부족 '+h.shortageCount+'건</span>':''}
      </div>
      <div style="font-size:10px;color:var(--text-faint);margin-top:2px;">${h.simCode||''} | ${(h.meterVal||0).toLocaleString()}m × ${h.rollCount||1}롤</div>
    </div>`
  }).join('')
  if (!_pqsAllSims.length) listEl.innerHTML = '<div style="padding:30px;text-align:center;color:var(--text-faint);font-size:12px;">항목 없음</div>'
  if (_pqsHdCurrentCode) {
    const found = _pqsAllSims.find(h => h.pqsCode === _pqsHdCurrentCode)
    if (found) pqsHdSelect(_pqsHdCurrentCode)
    else {
      _pqsHdCurrentCode = ''
      const empty = document.getElementById('pqs-hd-empty')
      const detail= document.getElementById('pqs-hd-detail')
      if (empty) empty.style.display='block'
      if (detail) detail.style.display='none'
    }
  }
}

async function pqsHdSelect(code) {
  _pqsHdCurrentCode = code
  // active 스타일 갱신
  _pqsAllSims.forEach(h => {
    const el = document.getElementById('pqs-hd-item-' + h.pqsCode)
    if (!el) return
    el.style.background = h.pqsCode === code ? '#052e1c' : 'var(--bg-base)'
  })
  const empty  = document.getElementById('pqs-hd-empty')
  const detail = document.getElementById('pqs-hd-detail')
  if (empty)  empty.style.display='none'
  if (detail) { detail.style.display='block'; detail.innerHTML='<div style="color:var(--text-faint);padding:20px;">로딩 중...</div>' }
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/' + code)
    const data = await res.json()
    if (!data.success) { if (detail) detail.innerHTML='<div class="empty-state">조회 실패</div>'; return }
    if (detail) detail.innerHTML = pqsBuildDetailHtml(data, false)
  } catch(e) { if (detail) detail.innerHTML='<div class="empty-state">오류: '+e.message+'</div>' }
}

// ── 편집 패널 열기 ────────────────────────────────────────────
async function pqsOpenEdit(code) {
  _pqsCurrentCode = code
  const panel = document.getElementById('pqs-edit-panel')
  if (panel) panel.style.display='flex'
  await pqsRefreshEditPanel()
}

async function pqsRefreshEditPanel() {
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode)
    const data = await res.json()
    if (!data.success) { toast('조회 실패: ' + data.message, 'err'); return }
    _pqsCurrentData = data
    pqsPopulateEditPanel(data)
  } catch(e) { toast('오류: ' + e.message, 'err') }
}

function pqsPopulateEditPanel(data) {
  const h = data.header
  const ds= data.details || []

  // 헤더 정보
  _setTxt('pqs-edit-code', h.pqsCode)
  _setTxt('pqs-edit-title', '생산수량 시뮬레이션 — ' + h.pqsCode)
  _setTxt('pqs-edit-subtitle', '참조: ' + (h.simCode||'') + ' | 호기: ' + (h.machineNo||'') + ' | 평량: ' + (h.basisWeight||0) + 'g')
  const simLink = document.getElementById('pqs-edit-simlink')
  if (simLink) { simLink.textContent = h.simCode||''; simLink.dataset.simCode = h.simCode||'' }
  _setTxt('pqs-edit-machine', h.machineNo||'-')
  _setTxt('pqs-edit-bw', (h.basisWeight||0) + 'g')
  _setTxt('pqs-edit-jwidth', (h.jumboWidth||0).toLocaleString() + 'mm')
  _setTxt('pqs-edit-loss', (h.lossRate||0).toFixed(2) + '%')

  // 상태 뱃지
  const sBadge = document.getElementById('pqs-edit-status-badge')
  if (sBadge) sBadge.outerHTML = _pqsStatusBadge(h.status).replace('span','span id="pqs-edit-status-badge"')
  const cBadge = document.getElementById('pqs-edit-combo-badge')
  if (cBadge) cBadge.outerHTML = _pqsComboTypeBadge(h.comboType).replace('span','span id="pqs-edit-combo-badge"')

  // 변수 입력값
  const mInp = document.getElementById('pqs-inp-meter')
  const rInp = document.getElementById('pqs-inp-roll')
  if (mInp) mInp.value = h.meterVal||7000
  if (rInp) rInp.value = h.rollCount||1

  // 수동 뱃지
  const mBadge = document.getElementById('pqs-meter-badge')
  const rBadge = document.getElementById('pqs-roll-badge')
  const mHint  = document.getElementById('pqs-meter-auto-hint')
  const rHint  = document.getElementById('pqs-roll-auto-hint')
  if (mBadge) mBadge.style.display = h.isManualMeter ? 'inline-block' : 'none'
  if (rBadge) rBadge.style.display = h.isManualRoll  ? 'inline-block' : 'none'
  if (mHint)  mHint.textContent  = h.isManualMeter && h.meterAuto    ? '(자동: ' + h.meterAuto + 'm)'    : ''
  if (rHint)  rHint.textContent  = h.isManualRoll  && h.rollCountAuto? '(자동: ' + h.rollCountAuto + '롤)': ''

  // 자동 되돌리기 버튼
  const resetBtn = document.getElementById('pqs-reset-vars-btn')
  if (resetBtn) resetBtn.style.display = (h.isManualMeter || h.isManualRoll) ? 'inline-flex' : 'none'

  // 계산식 정보
  const fInfo = document.getElementById('pqs-formula-info')
  if (fInfo) {
    if (h.formulaId) {
      const c = h.formulaConstants || {}
      fInfo.innerHTML = `<i class="fas fa-check-circle" style="color:#10b981;"></i> 계산식 v${h.formulaVersion||1} 적용 — 연당매수: ${c.reams_per_unit||500}, 환산계수: ${c.mm_per_m||1000}, 미미: ${c.mimi_mm||30}mm`
    } else {
      fInfo.innerHTML = '<i class="fas fa-exclamation-triangle" style="color:#fbbf24;"></i> <b style="color:#fbbf24;">계산식 미등록</b> — 제약조건 설정에서 계산식을 등록하세요.'
    }
  }

  // 디테일 테이블
  pqsRenderDetailTable(ds, h)

  // 재조합 버튼 활성화
  const recBtn = document.getElementById('pqs-btn-recombine')
  if (recBtn) recBtn.style.display = h.shortageCount > 0 ? 'inline-flex' : 'none'
}

function _setTxt(id, txt) {
  const el = document.getElementById(id)
  if (el) el.textContent = txt
}

function pqsRenderDetailTable(details, header) {
  const tbody = document.getElementById('pqs-detail-tbody')
  if (!tbody) return

  const h = header || (_pqsCurrentData && _pqsCurrentData.header) || {}
  const meterCommon = h.meterVal || 7000
  const rollCommon  = h.rollCount || 1

  if (!details.length) {
    tbody.innerHTML = '<tr><td colspan="15" class="empty-state">디테일 없음</td></tr>'
    pqsRenderSummary(details)
    return
  }

  // 계산식 없으면 경고 행
  const noFormula = !h.formulaId

  tbody.innerHTML = details.map((d, i) => {
    const effectiveMeter = d.meterVal  != null ? d.meterVal  : meterCommon
    const effectiveRoll  = d.rollCount != null ? d.rollCount : rollCommon

    // 지장 입력 여부
    const hasHeight = d.paperHeight && d.paperHeight > 0

    // 예상수량 표시
    let kCell, lCell, judgCell
    if (noFormula) {
      kCell    = '<span style="color:#fbbf24;font-size:10px;">계산식 미등록</span>'
      lCell    = '<span style="color:var(--text-faint);">-</span>'
      judgCell = '<span style="color:#fbbf24;font-size:10px;">미등록</span>'
    } else if (!hasHeight) {
      kCell    = '<input type="number" min="1" placeholder="지장입력" style="width:60px;padding:2px 4px;border-radius:4px;border:1px dashed #f59e0b;background:#1a1000;color:#fbbf24;font-size:10px;text-align:right;" onchange="pqsSetHeight('+d.id+',this.value)" title="지장(세로,mm)을 입력하면 자동 계산됩니다">'
      lCell    = '<span style="color:var(--text-faint);">-</span>'
      judgCell = '<span style="color:#f59e0b;font-size:10px;">지장필요</span>'
    } else {
      const eq = d.expectedQty != null ? Number(d.expectedQty) : 0
      const lq = d.shortageQty != null ? Number(d.shortageQty) : 0
      kCell = `<span style="font-weight:700;color:#38bdf8;">${eq.toFixed(2)}</span><span style="font-size:10px;color:var(--text-faint);"> R</span>`
      const lColor = lq < -0.001 ? '#f87171' : lq > 0.001 ? '#34d399' : '#93c5fd'
      lCell = `<span style="font-weight:700;color:${lColor};">${lq.toFixed(2)}</span><span style="font-size:10px;color:var(--text-faint);"> R</span>`
      judgCell = _pqsJudgmentBadge(d.judgment)
    }

    // 실지폭 불일치 경고
    const rwCell = d.widthMismatch
      ? `<span style="color:#f87171;" title="불일치: 규칙 계산값 ${d.widthExpected||'?'}mm">${(d.realWidth||0).toLocaleString()}<i class="fas fa-exclamation-triangle" style="margin-left:3px;"></i></span>`
      : `<span>${(d.realWidth||0).toLocaleString()}</span>`

    // 개별 수정 표시
    const individualBadge = d.isIndividual
      ? '<span style="padding:1px 5px;border-radius:6px;font-size:9px;background:#2e1065;color:#a78bfa;border:1px solid #7c3aed55;">개별</span>'
      : ''

    return `<tr>
      <td class="center" style="color:var(--text-faint);">${i+1}</td>
      <td><span style="font-size:11px;font-weight:700;color:#10b981;">${d.seonCode||''}</span></td>
      <td style="font-size:11px;">${d.sapOrderNo||''}</td>
      <td class="center" style="font-size:11px;">${d.sapItemNo||''}</td>
      <td style="font-size:10px;color:var(--text-faint);max-width:80px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${d.customerName||''}">${d.customerName||''}</td>
      <td class="num">${(d.paperWidth||0).toLocaleString()}<span style="font-size:9px;color:var(--text-faint);">mm</span></td>
      <td class="num">${rwCell}</td>
      <td class="num" style="color:#f59e0b;">${hasHeight ? (d.paperHeight||0).toLocaleString()+'<span style="font-size:9px;color:var(--text-faint);">mm</span>' : '<span style="color:#f59e0b;font-size:10px;">미입력</span>'}</td>
      <td class="num">${(d.orderQtyR||0).toFixed(2)}<span style="font-size:10px;color:var(--text-faint);"> ${d.unit||'R'}</span></td>
      <td class="center">${d.pokCount||1}</td>
      <td class="num">${kCell}</td>
      <td class="num">${lCell}</td>
      <td class="center">${judgCell}</td>
      <td class="center">${individualBadge}
        ${!noFormula&&hasHeight?`<button onclick="pqsEditIndividual(${d.id})" style="padding:1px 5px;font-size:9px;border-radius:4px;border:1px solid var(--border);background:var(--bg-input);color:var(--text-muted);cursor:pointer;">개별수정</button>`:''}
      </td>
      <td style="font-size:10px;">${d.paperTypeCode||''}</td>
    </tr>`
  }).join('')

  pqsRenderSummary(details)
}

function pqsRenderSummary(details) {
  const bar = document.getElementById('pqs-summary-bar')
  if (!bar) return
  if (!details.length) { bar.style.display='none'; return }
  bar.style.display='block'
  const totalOrd = details.reduce((s,d) => s + (d.orderQtyR||0), 0)
  const totalExp = details.reduce((s,d) => s + (d.expectedQty||0), 0)
  const totalSht = details.reduce((s,d) => s + (d.shortageQty||0), 0)
  const sCount   = details.filter(d => d.judgment==='shortage').length
  const surCount = details.filter(d => d.judgment==='surplus').length
  const eCount   = details.filter(d => d.judgment==='exact').length
  _setTxt('pqs-sum-order',    totalOrd.toFixed(2) + ' R')
  _setTxt('pqs-sum-expected', totalExp.toFixed(2) + ' R')
  const sumEl = document.getElementById('pqs-sum-shortage')
  if (sumEl) {
    const c = totalSht < -0.001 ? '#f87171' : totalSht > 0.001 ? '#34d399' : '#93c5fd'
    sumEl.style.color = c
    sumEl.textContent = totalSht.toFixed(2) + ' R'
  }
  const jEl = document.getElementById('pqs-judgment-counts')
  if (jEl) jEl.innerHTML = `
    <span style="color:#f87171;">부족 <b>${sCount}</b>건</span>
    <span style="color:#34d399;">잉여 <b>${surCount}</b>건</span>
    <span style="color:#93c5fd;">일치 <b>${eCount}</b>건</span>
  `
}

// ── 변수 변경 ─────────────────────────────────────────────────
var _pqsVarChangeTimer = null
function pqsOnVarInput() {
  clearTimeout(_pqsVarChangeTimer)
  _pqsVarChangeTimer = setTimeout(pqsOnVarChange, 800)
}
async function pqsOnVarChange() {
  const mInp = document.getElementById('pqs-inp-meter')
  const rInp = document.getElementById('pqs-inp-roll')
  const errEl= document.getElementById('pqs-var-err')
  if (!mInp || !rInp) return
  const m = Number(mInp.value)
  const r = Number(rInp.value)
  if (m <= 0) {
    if (errEl) { errEl.style.display='block'; errEl.textContent='미터수는 0보다 커야 합니다. (현재: ' + m + ')' }
    return
  }
  if (!Number.isInteger(r) || r < 1) {
    if (errEl) { errEl.style.display='block'; errEl.textContent='반영롤수는 1 이상의 정수여야 합니다. (현재: ' + r + ')' }
    return
  }
  if (errEl) errEl.style.display='none'

  // 경고: 미터수 과도한 값
  if (m > 30000) {
    if (!confirm('미터수 ' + m.toLocaleString() + 'm 는 기준 대비 과도한 값입니다. 계속하시겠습니까?')) {
      if (mInp) mInp.value = _pqsCurrentData?.header?.meterVal || 7000
      return
    }
  }

  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/vars', {
      method: 'PATCH',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ meterVal: m, rollCount: r }),
    })
    const data = await res.json()
    if (!data.success) { if(errEl){errEl.style.display='block';errEl.textContent='저장 실패: '+data.message}; return }
    _pqsCurrentData = { ...(_pqsCurrentData||{}), header: data.header, details: data.details }
    pqsPopulateEditPanel(_pqsCurrentData)
    // 판정 변경 알림
    if (data.alerts && data.alerts.length) {
      const msgs = data.alerts.map(a => {
        const bf = {shortage:'부족',surplus:'잉여',exact:'일치'}[a.before]||a.before
        const af = {shortage:'부족',surplus:'잉여',exact:'일치'}[a.after]||a.after
        return `${a.seonCode}: ${bf} → ${af}`
      })
      toast('판정 변경 알림\n' + msgs.join('\n'), 'info', 5000)
    }
  } catch(e) { if(errEl){errEl.style.display='block';errEl.textContent='통신 오류: '+e.message} }
}

async function pqsResetVars() {
  if (!confirm('자동 제안값으로 되돌리겠습니까?\n(개별 수정된 라인도 모두 초기화됩니다)')) return
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/reset-vars', { method: 'PATCH' })
    const data = await res.json()
    if (!data.success) { toast('되돌리기 실패: ' + data.message, 'err'); return }
    _pqsCurrentData = { ...(_pqsCurrentData||{}), header: data.header, details: data.details }
    pqsPopulateEditPanel(_pqsCurrentData)
    toast('자동 제안값으로 초기화되었습니다.', 'ok')
  } catch(e) { toast('오류: ' + e.message, 'err') }
}

// ── 지장 입력 ─────────────────────────────────────────────────
async function pqsSetHeight(detailId, val) {
  const ph = Number(val)
  if (ph <= 0) { toast('지장은 0보다 커야 합니다', 'err'); return }
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/details/' + detailId + '/height', {
      method: 'PATCH',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ paperHeight: ph }),
    })
    const data = await res.json()
    if (!data.success) { toast('지장 저장 실패: ' + data.message, 'err'); return }
    _pqsCurrentData = { ...(_pqsCurrentData||{}), header: data.header, details: data.details }
    pqsRenderDetailTable(data.details, data.header)
    toast('지장 입력 완료 — 예상수량 재계산됨', 'ok')
  } catch(e) { toast('오류: ' + e.message, 'err') }
}

// ── 개별 라인 수정 모달 (간단) ────────────────────────────────
function pqsEditIndividual(detailId) {
  const d = (_pqsCurrentData?.details || []).find(x => x.id === detailId)
  if (!d) return
  const h = _pqsCurrentData?.header || {}
  const curM = d.meterVal  != null ? d.meterVal  : h.meterVal
  const curR = d.rollCount != null ? d.rollCount : h.rollCount
  const newM = prompt(`[${d.seonCode}] 개별 미터수(m) 입력 (현재: ${curM})`, curM)
  if (newM === null) return
  const newR = prompt(`[${d.seonCode}] 개별 반영롤수 입력 (현재: ${curR})`, curR)
  if (newR === null) return
  const m = Number(newM), r = Number(newR)
  if (m <= 0) { toast('미터수는 0보다 커야 합니다', 'err'); return }
  if (!Number.isInteger(r) || r < 1) { toast('반영롤수는 1 이상 정수', 'err'); return }
  const reason = prompt('수정 사유 (선택)', '') || ''
  fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/details/' + detailId + '/vars', {
    method: 'PATCH',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ meterVal: m, rollCount: r, reason }),
  }).then(r => r.json()).then(data => {
    if (!data.success) { toast('저장 실패: ' + data.message, 'err'); return }
    _pqsCurrentData = { ...(_pqsCurrentData||{}), header: data.header, details: data.details }
    pqsPopulateEditPanel(_pqsCurrentData)
    toast(`[${d.seonCode}] 개별값 적용 완료`, 'ok')
    if (data.alert) {
      const bf = {shortage:'부족',surplus:'잉여',exact:'일치'}[data.alert.before]||data.alert.before
      const af = {shortage:'부족',surplus:'잉여',exact:'일치'}[data.alert.after]||data.alert.after
      toast(`판정 변경: ${data.alert.seonCode} ${bf} → ${af}`, 'info', 4000)
    }
  }).catch(e => toast('오류: ' + e.message, 'err'))
}

// ── 저장·확정·삭제 ────────────────────────────────────────────
async function pqsSave() {
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/save', { method: 'PATCH' })
    const data = await res.json()
    if (!data.success) { toast('저장 실패: ' + data.message, 'err'); return }
    _pqsCurrentData = { ...(_pqsCurrentData||{}), header: data.header }
    pqsPopulateEditPanel(_pqsCurrentData)
    toast('[' + _pqsCurrentCode + '] 저장 완료', 'ok')
    pqsLoadSims()
  } catch(e) { toast('오류: ' + e.message, 'err') }
}

async function pqsConfirm() {
  if (!confirm('[' + _pqsCurrentCode + '] 생산수량 시뮬레이션을 확정하시겠습니까?\n확정 후에는 수정이 불가합니다.')) return
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/confirm', { method: 'PATCH' })
    const data = await res.json()
    if (!data.success) { toast('확정 실패: ' + data.message, 'err'); return }
    _pqsCurrentData = { ...(_pqsCurrentData||{}), header: data.header }
    pqsPopulateEditPanel(_pqsCurrentData)
    toast('[' + _pqsCurrentCode + '] 확정 완료!', 'ok')
    pqsLoadSims()
  } catch(e) { toast('오류: ' + e.message, 'err') }
}

async function pqsDelete() {
  if (!confirm('[' + _pqsCurrentCode + '] 시뮬레이션을 삭제하시겠습니까?\n삭제 후 복구할 수 없습니다.')) return
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode, { method: 'DELETE' })
    const data = await res.json()
    if (!data.success) { toast('삭제 실패: ' + data.message, 'err'); return }
    toast('[' + _pqsCurrentCode + '] 삭제 완료', 'ok')
    pqsClosePanelAndRefresh()
  } catch(e) { toast('오류: ' + e.message, 'err') }
}

function pqsClosePanelAndRefresh() {
  const panel = document.getElementById('pqs-edit-panel')
  if (panel) panel.style.display='none'
  _pqsCurrentCode = ''
  _pqsCurrentData = null
  pqsLoadSims()
}

// ── 수정이력 모달 ─────────────────────────────────────────────
async function pqsOpenHistory() {
  const modal = document.getElementById('pqs-history-modal')
  if (modal) modal.style.display='flex'
  const codeEl = document.getElementById('pqs-history-code')
  if (codeEl) codeEl.textContent = _pqsCurrentCode
  const hist = _pqsCurrentData?.history || []
  const tbody= document.getElementById('pqs-history-tbody')
  if (!tbody) return
  if (!hist.length) { tbody.innerHTML='<tr><td colspan="8" class="empty-state">수정 이력 없음</td></tr>'; return }
  tbody.innerHTML = hist.map(r => {
    const fLabel = r.fieldName === 'meter_val' ? '미터수(m)' : r.fieldName === 'roll_count' ? '반영롤수' : r.fieldName
    const bf = {shortage:'부족',surplus:'잉여',exact:'일치'}[r.judgmentBefore]||r.judgmentBefore||'-'
    const af = {shortage:'부족',surplus:'잉여',exact:'일치'}[r.judgmentAfter] ||r.judgmentAfter ||'-'
    return `<tr>
      <td style="font-size:11px;">${r.modifiedAt||''}</td>
      <td>${fLabel}</td>
      <td class="num">${Number(r.oldVal).toLocaleString()}</td>
      <td class="num"><b style="color:#38bdf8;">${Number(r.newVal).toLocaleString()}</b></td>
      <td class="num" style="color:var(--text-faint);">${r.autoSuggested!=null?Number(r.autoSuggested).toLocaleString():'-'}</td>
      <td>${r.modifiedBy||''}</td>
      <td style="font-size:10px;">${r.reason||''}</td>
      <td class="center" style="font-size:10px;">${bf!=='-'?bf+'→'+af:'-'}</td>
    </tr>`
  }).join('')
}
function pqsCloseHistory() {
  const modal = document.getElementById('pqs-history-modal')
  if (modal) modal.style.display='none'
}

// ── 지폭조합 선택 모달 ───────────────────────────────────────
var _pqsSelectedSimCode = ''
async function pqsOpenSourceModal() {
  const modal = document.getElementById('pqs-source-modal')
  if (modal) modal.style.display='flex'
  await pqsLoadSourceSessions()
}
function pqsCloseSourceModal() {
  const modal = document.getElementById('pqs-source-modal')
  if (modal) modal.style.display='none'
  _pqsSelectedSimCode = ''
}
async function pqsLoadSourceSessions() {
  const ct = (document.getElementById('pqs-src-combo-type') as HTMLSelectElement)?.value || ''
  const tbody= document.getElementById('pqs-src-tbody')
  if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="empty-state">로딩 중...</td></tr>'
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/source-sessions' + (ct?'?comboType='+ct:''))
    const data = await res.json()
    if (!data.success || !data.sessions?.length) {
      if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="empty-state">확정된 세션 없음</td></tr>'
      return
    }
    if (!tbody) return
    tbody.innerHTML = data.sessions.map((s:any) => `
      <tr onclick="pqsSelectSourceSession('${s.simCode}')" style="cursor:pointer;" onmouseenter="this.style.background='#0a2e1c'" onmouseleave="this.style.background=''">
        <td class="center"><input type="radio" name="pqs-src-radio" value="${s.simCode}" onchange="pqsSelectSourceSession('${s.simCode}')"></td>
        <td><b style="color:#a78bfa;">${s.simCode}</b></td>
        <td class="center">${_pqsComboTypeBadge(s.comboType)}</td>
        <td class="center">${s.machineNo||''}</td>
        <td class="num">${s.basisWeight||0}g</td>
        <td class="num">${s.confirmedCombos||0}</td>
        <td style="font-size:11px;">${s.confirmedAt||s.createdAt||''}</td>
      </tr>
    `).join('')
  } catch(e) { if(tbody) tbody.innerHTML='<tr><td colspan="7" class="empty-state">오류: '+e.message+'</td></tr>' }
}
function pqsSelectSourceSession(code) {
  _pqsSelectedSimCode = code
  const info = document.getElementById('pqs-src-sel-info')
  if (info) info.textContent = '선택: ' + code
  // 라디오 체크
  const radios = document.querySelectorAll('input[name="pqs-src-radio"]')
  radios.forEach((r:any) => { r.checked = r.value === code })
}
async function pqsCreateFromSelected() {
  if (!_pqsSelectedSimCode) { toast('세션을 선택하세요', 'err'); return }
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/from-sim-session', {
      method : 'POST',
      headers: {'Content-Type':'application/json'},
      body   : JSON.stringify({ simCode: _pqsSelectedSimCode }),
    })
    const data = await res.json()
    if (!data.success) { toast('생성 실패: ' + data.message, 'err'); return }
    toast('[' + data.pqsCode + '] 생산수량 시뮬레이션 생성 완료!', 'ok')
    pqsCloseSourceModal()
    await pqsLoadSims()
    pqsOpenEdit(data.pqsCode)
  } catch(e) { toast('오류: ' + e.message, 'err') }
}

// ── 재조합 모달 ──────────────────────────────────────────────
var _pqsSelectedCandidate = null
async function pqsOpenRecombine() {
  const modal = document.getElementById('pqs-recombine-modal')
  if (modal) modal.style.display='flex'
  _pqsSelectedCandidate = null
  const candDiv = document.getElementById('pqs-recombine-candidates')
  const infoEl  = document.getElementById('pqs-recombine-info')
  if (candDiv) candDiv.innerHTML='<div class="empty-state" style="padding:40px;">로딩 중...</div>'
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/recombine-candidates', { method: 'POST', headers: {'Content-Type':'application/json'}, body: '{}' })
    const data = await res.json()
    if (!data.success) { if(candDiv) candDiv.innerHTML='<div class="empty-state">조회 실패: '+data.message+'</div>'; return }
    if (infoEl) infoEl.textContent = '총 부족량: ' + (data.totalShortage||0).toFixed(2) + ' R'
    if (!data.candidates?.length) {
      if (candDiv) candDiv.innerHTML='<div class="empty-state" style="padding:40px;"><i class="fas fa-info-circle"></i> 미배치 오더 후보가 없습니다.</div>'
      return
    }
    if (candDiv) candDiv.innerHTML = data.candidates.map((c:any, i:number) => `
      <div onclick="pqsSelectCandidate(${i})" id="pqs-cand-${i}"
        style="padding:12px 14px;border-radius:8px;border:1.5px solid var(--border);cursor:pointer;transition:border-color .15s;"
        onmouseenter="this.style.borderColor='#fbbf24'" onmouseleave="if(_pqsSelectedCandidate!=${i})this.style.borderColor='var(--border)'">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
          <b style="color:#fbbf24;">후보 ${i+1}</b>
          <span style="font-size:11px;padding:1px 8px;border-radius:8px;background:#292100;color:#fbbf24;border:1px solid #d9770655;">충족률 ${c.fulfillRate.toFixed(1)}%</span>
          <span style="font-size:11px;padding:1px 8px;border-radius:8px;background:#1e3a5f;color:#60a5fa;border:1px solid #3b82f655;">Loss ${c.newLossRate.toFixed(2)}%</span>
          <span style="font-size:11px;padding:1px 8px;border-radius:8px;background:#052e1c;color:#34d399;border:1px solid #34d39955;">잔여부족 ${c.remainShortage.toFixed(2)}R</span>
        </div>
        <div style="display:flex;gap:14px;font-size:11px;color:var(--text-faint);flex-wrap:wrap;">
          <span>오더: <b style="color:var(--text);">${c.sapOrderNo||''} ${c.sapItemNo||''}</b></span>
          <span>납품처: <b style="color:var(--text);">${c.customerName||''}</b></span>
          <span>지폭: <b style="color:var(--text);">${(c.paperWidth||0).toLocaleString()}mm</b></span>
          <span>오더수량: <b style="color:var(--text);">${(c.orderQtyR||0).toFixed(2)}R</b></span>
          <span>예상수량: <b style="color:#38bdf8;">${(c.expectedQty||0).toFixed(2)}R</b></span>
          <span>새합계지폭: <b style="color:var(--text);">${(c.newJumboWidth||0).toLocaleString()}mm</b></span>
        </div>
      </div>
    `).join('')
  } catch(e) { if(candDiv) candDiv.innerHTML='<div class="empty-state">오류: '+e.message+'</div>' }
}
function pqsSelectCandidate(idx) {
  _pqsSelectedCandidate = idx
  document.querySelectorAll('[id^="pqs-cand-"]').forEach((el:any,i) => {
    el.style.borderColor = i === idx ? '#fbbf24' : 'var(--border)'
  })
  const execBtn = document.getElementById('pqs-recombine-exec-btn') as HTMLButtonElement
  const selInfo = document.getElementById('pqs-recombine-sel-info')
  if (execBtn) { execBtn.disabled=false; execBtn.style.background='#fbbf24'; execBtn.style.color='#000'; execBtn.style.cursor='pointer' }
  if (selInfo) selInfo.textContent = '후보 ' + (idx+1) + ' 선택됨'
}
function pqsCloseRecombine() {
  const modal = document.getElementById('pqs-recombine-modal')
  if (modal) modal.style.display='none'
  _pqsSelectedCandidate = null
}
async function pqsExecRecombine() {
  if (_pqsSelectedCandidate === null) { toast('후보를 선택하세요', 'err'); return }
  const candDiv = document.getElementById('pqs-recombine-candidates')
  const items = candDiv ? Array.from(candDiv.querySelectorAll('[id^="pqs-cand-"]')) : []
  // 선택된 후보 데이터 재조회
  try {
    const res2  = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/recombine-candidates', { method: 'POST', headers: {'Content-Type':'application/json'}, body: '{}' })
    const data2 = await res2.json()
    const selected = data2.candidates?.[_pqsSelectedCandidate]
    if (!selected) { toast('후보 데이터 없음', 'err'); return }
    const res3 = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/recombine', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ addedOrders: [{ ...selected }] })
    })
    const data3 = await res3.json()
    if (!data3.success) { toast('재조합 실패: ' + data3.message, 'err'); return }
    toast('[' + data3.newPqsCode + '] 재조합 생성 완료! (원본 보존)', 'ok')
    pqsCloseRecombine()
    await pqsLoadSims()
    pqsOpenEdit(data3.newPqsCode)
  } catch(e) { toast('오류: ' + e.message, 'err') }
}

// ── 지폭조합 조회로 이동 ─────────────────────────────────────
function pqsGoToSimHistory(e) {
  e.preventDefault()
  const code = e.target.dataset.simCode
  pqsClosePanelAndRefresh()
  goPage('sim-history')
  // 해당 세션 자동 선택
  setTimeout(() => {
    const inp = document.getElementById('sh-filter-code') as HTMLInputElement
    if (inp) { inp.value = code; applySimHistoryFilter() }
  }, 300)
}

function pqsResetView() {
  _pqsComboTypeFilter = ''
  _pqsCurrentCode = ''
  _pqsCurrentData = null
  // 라디오 초기화
  const allRadio = document.querySelector('input[name="pqs-combo-type-radio"][value=""]') as HTMLInputElement
  if (allRadio) allRadio.checked = true
  pqsOnComboTypeRadio('')
}

// ── HD형 디테일 HTML 빌드 ────────────────────────────────────
function pqsBuildDetailHtml(data:any, editable:boolean) {
  const h  = data.header
  const ds = data.details || []
  const mHtml = h.isManualMeter ? `<span style="margin-left:4px;padding:1px 5px;border-radius:6px;font-size:9px;background:#2e1065;color:#a78bfa;">수동</span>` : ''
  const rHtml = h.isManualRoll  ? `<span style="margin-left:4px;padding:1px 5px;border-radius:6px;font-size:9px;background:#2e1065;color:#a78bfa;">수동</span>` : ''
  const rows = ds.map((d:any,i:number) => {
    const hasH = d.paperHeight > 0
    const eq = hasH ? Number(d.expectedQty||0) : null
    const lq = hasH ? Number(d.shortageQty||0) : null
    const lColor = lq===null ? '#9ca3af' : lq<-0.001?'#f87171':lq>0.001?'#34d399':'#93c5fd'
    return `<tr>
      <td class="center">${i+1}</td>
      <td><b style="color:#10b981;font-size:11px;">${d.seonCode||''}</b></td>
      <td style="font-size:11px;">${d.sapOrderNo||''} ${d.sapItemNo||''}</td>
      <td class="num">${(d.paperWidth||0).toLocaleString()}</td>
      <td class="num" style="color:#f59e0b;">${hasH?(d.paperHeight||0).toLocaleString():'<span style="color:#f59e0b;font-size:10px;">미입력</span>'}</td>
      <td class="num">${(d.orderQtyR||0).toFixed(2)} ${d.unit||'R'}</td>
      <td class="center">${d.pokCount||1}</td>
      <td class="num" style="color:#38bdf8;">${eq!==null?eq.toFixed(2):'-'}</td>
      <td class="num" style="color:${lColor};">${lq!==null?lq.toFixed(2):'-'}</td>
      <td class="center">${hasH?_pqsJudgmentBadge(d.judgment):'-'}</td>
    </tr>`
  }).join('')
  return `<div style="padding:8px 0 6px;">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
      <b style="color:#10b981;">${h.pqsCode}</b>
      ${_pqsComboTypeBadge(h.comboType)} ${_pqsStatusBadge(h.status)}
      ${h.shortageCount>0?'<span style="padding:2px 6px;border-radius:8px;font-size:10px;background:#3b0f0f;color:#f87171;border:1px solid #ef444455;">부족 '+h.shortageCount+'건</span>':''}
    </div>
    <div style="display:flex;gap:16px;font-size:11px;color:var(--text-faint);margin-bottom:10px;flex-wrap:wrap;">
      <span>참조: <b style="color:#a78bfa;">${h.simCode||''}</b></span>
      <span>호기: <b style="color:var(--text);">${h.machineNo||''}</b></span>
      <span>평량: <b style="color:var(--text);">${h.basisWeight||0}g</b></span>
      <span>미터수: <b style="color:#38bdf8;">${(h.meterVal||0).toLocaleString()}m${mHtml}</b></span>
      <span>반영롤수: <b style="color:#38bdf8;">${h.rollCount||1}롤${rHtml}</b></span>
    </div>
    <div style="overflow-x:auto;">
      <table class="data-table" style="min-width:700px;font-size:11px;">
        <thead><tr>
          <th class="center">#</th><th>세선코드</th><th>오더번호</th>
          <th class="num">지폭(가로)</th><th class="num" style="color:#f59e0b;">지장(세로)</th>
          <th class="num">오더수량</th><th class="center">폭수</th>
          <th class="num" style="color:#38bdf8;">예상수량</th><th class="num">부족수량</th><th class="center">판정</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div style="margin-top:8px;text-align:right;">
      <button onclick="pqsOpenEdit('${h.pqsCode}')" style="padding:6px 14px;font-size:11px;font-weight:700;border-radius:6px;border:1.5px solid #10b981;background:#052e1c;color:#10b981;cursor:pointer;">
        <i class="fas fa-edit"></i> 편집 패널 열기
      </button>
    </div>
  </div>`
}

