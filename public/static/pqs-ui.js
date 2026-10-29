// ══════════════════════════════════════════════════════════════
// 제약조건 설정 > 생산수량 계산식 마스터 (PQS Formula)
// ══════════════════════════════════════════════════════════════

// 검증 케이스 정의 (Sheet 조합)
// #1 = S-2026-10-20-0001#1 (미터수 7000, 롤수 2) — 3라인
// #2 = S-2026-10-20-0001#2 (미터수 5000, 롤수 3) — 3라인
const _PQS_VERIFY_CASES = [
  { seonCode:'#1', E:940,  F:100, H:2, I:7000, J:2, expectK:59.57, expectL:-40.43 },
  { seonCode:'#1', E:500,  F:50,  H:1, I:7000, J:2, expectK:56.00, expectL:6.00 },
  { seonCode:'#1', E:700,  F:80,  H:2, I:7000, J:2, expectK:80.00, expectL:0.00 },
  { seonCode:'#2', E:940,  F:70,  H:2, I:5000, J:3, expectK:63.83, expectL:-6.17 },
  { seonCode:'#2', E:500,  F:50,  H:1, I:5000, J:3, expectK:60.00, expectL:10.00 },
  { seonCode:'#2', E:700,  F:80,  H:2, I:5000, J:3, expectK:85.71, expectL:5.71 },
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

    if (cov) {
      cov.innerHTML = types.map(t => {
        const active = formulas.find((f) => f.comboType===t && f.isActive)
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
    if (tbody) tbody.innerHTML = formulas.map((f) => {
      const c = f.constants||{}
      const constStr = '\uC5F0\uB2F9\uB9E4\uC218:' + (c.reams_per_unit||'-') + ' / \uD658\uC0B0:' + (c.mm_per_m||'-') + ' / \uBBF8\uBBF8:' + (c.mimi_mm||'-') + 'mm'
      const activeBadge = f.isActive
        ? '<span style="padding:1px 7px;border-radius:8px;font-size:10px;font-weight:700;background:#052e1c;color:#34d399;border:1px solid #34d39955;">활성</span>'
        : '<span style="padding:1px 7px;border-radius:8px;font-size:10px;font-weight:700;background:#1f2937;color:#6b7280;border:1px solid #374151;">비활성</span>'
      return `<tr>
        <td class="center" style="color:var(--text-faint);">${f.id}</td>
        <td class="center">${_pqsComboTypeBadge(f.comboType)}</td>
        <td>${f.formulaName||''}</td>
        <td style="font-size:11px;font-family:monospace;color:#a78bfa;">${f.formulaExpr||''}</td>
        <td style="font-size:10px;color:var(--text-faint);">${constStr}</td>
        <td class="center">${f.version||1}</td>
        <td class="center">${f.validFrom||''}</td>
        <td class="center">${activeBadge}</td>
        <td class="center">
          <button onclick="pqsOpenFormulaEdit(${f.id})" style="padding:2px 8px;font-size:10px;border-radius:4px;border:1px solid var(--border);background:var(--bg-input);color:var(--text-muted);cursor:pointer;">수정</button>
        </td>
      </tr>`
    }).join('')
  } catch(e) { if(tbody) tbody.innerHTML='<tr><td colspan="9" class="empty-state">오류: '+e.message+'</td></tr>' }
}

async function pqsOpenFormulaEdit(id) {
  const modal = document.getElementById('pqs-formula-modal')
  if (modal) modal.style.display='flex'
  const title = document.getElementById('pqs-formula-modal-title')
  if (title) title.textContent = id ? '계산식 수정' : '계산식 신규 등록'
  const idInp = document.getElementById('pqs-formula-id')
  if (idInp) idInp.value = id ? String(id) : ''
  if (!id) {
    (document.getElementById('pqs-formula-combo-type')).value = 'sheet';
    (document.getElementById('pqs-formula-name')).value = '';
    (document.getElementById('pqs-formula-expr')).value = '';
    (document.getElementById('pqs-formula-rpu')).value = '500';
    (document.getElementById('pqs-formula-mmm')).value = '1000';
    (document.getElementById('pqs-formula-mimi')).value = '30';
    (document.getElementById('pqs-formula-dec')).value = '2';
    (document.getElementById('pqs-formula-note')).value = '';
    return
  }
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/formulas')
    const data = await res.json()
    const f    = (data.formulas||[]).find((x) => x.id === id)
    if (!f) return
    const c = f.constants||{}
    ;(document.getElementById('pqs-formula-combo-type')).value = f.comboType||'sheet';
    (document.getElementById('pqs-formula-name')).value = f.formulaName||'';
    (document.getElementById('pqs-formula-expr')).value = f.formulaExpr||'';
    (document.getElementById('pqs-formula-rpu')).value  = c.reams_per_unit||500;
    (document.getElementById('pqs-formula-mmm')).value  = c.mm_per_m||1000;
    (document.getElementById('pqs-formula-mimi')).value = c.mimi_mm||30;
    (document.getElementById('pqs-formula-dec')).value  = f.decimalPlaces||2;
    (document.getElementById('pqs-formula-note')).value = f.note||'';
  } catch {}
}
function pqsCloseFormulaModal() {
  const modal = document.getElementById('pqs-formula-modal')
  if (modal) modal.style.display='none'
}
function pqsVerifyFormula() {
  const exprEl  = document.getElementById('pqs-formula-expr')
  const rpuEl   = document.getElementById('pqs-formula-rpu')
  const mmmEl   = document.getElementById('pqs-formula-mmm')
  const resDiv  = document.getElementById('pqs-verify-result')
  const rpu = Number(rpuEl?.value||500), mmm = Number(mmmEl?.value||1000)

  let allOk = true
  const rows = _PQS_VERIFY_CASES.map(vc => {
    const { seonCode, E, F, H, I, J, expectK, expectL } = vc
    const actualK = (I * mmm / E / rpu) * H * J
    const actualL = actualK - F
    const kOk = Math.abs(actualK - expectK) < 0.015
    const lOk = Math.abs(actualL - expectL) < 0.015
    const ok  = kOk && lOk
    if (!ok) allOk = false
    const icon = ok ? '✓' : '✗'
    const color= ok ? '#10b981' : '#f87171'
    return `<tr style="color:${color};">
      <td class="center">${seonCode}</td>
      <td class="num">${E}</td><td class="num">${F}</td><td class="center">${H}</td>
      <td class="num">${I.toLocaleString()}</td><td class="center">${J}</td>
      <td class="num"><b>${actualK.toFixed(2)}</b></td>
      <td class="num">${expectK.toFixed(2)}</td>
      <td class="num"><b>${actualL.toFixed(2)}</b></td>
      <td class="num">${expectL.toFixed(2)}</td>
      <td class="center" style="font-size:14px;">${icon}</td>
    </tr>`
  }).join('')
  if (resDiv) resDiv.innerHTML = `
    <div style="margin-bottom:8px;font-weight:700;color:${allOk?'#10b981':'#f87171'};">
      ${allOk ? '✓ 검증 통과 (6건 전체 일치)' : '✗ 검증 실패 — 계산식 또는 상수를 확인하세요'}
    </div>
    <div style="overflow-x:auto;">
    <table class="data-table" style="font-size:11px;">
      <thead><tr>
        <th>조합</th><th class="num">지장(E)</th><th class="num">오더수량(F)</th><th class="center">폭수(H)</th>
        <th class="num">미터수(I)</th><th class="center">롤수(J)</th>
        <th class="num" style="color:#38bdf8;">예상K(실)</th><th class="num">예상K(기대)</th>
        <th class="num">부족L(실)</th><th class="num">부족L(기대)</th>
        <th class="center">결과</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    </div>`
}
async function pqsSaveFormula() {
  const ct   = (document.getElementById('pqs-formula-combo-type')).value
  const name = (document.getElementById('pqs-formula-name'))?.value?.trim()
  const expr = (document.getElementById('pqs-formula-expr'))?.value?.trim()
  const rpu  = Number((document.getElementById('pqs-formula-rpu'))?.value||500)
  const mmm  = Number((document.getElementById('pqs-formula-mmm'))?.value||1000)
  const mimi = Number((document.getElementById('pqs-formula-mimi'))?.value||30)
  const dec  = Number((document.getElementById('pqs-formula-dec'))?.value||2)
  const note = (document.getElementById('pqs-formula-note'))?.value?.trim()||''
  const idEl = document.getElementById('pqs-formula-id')
  const fid  = idEl?.value ? Number(idEl.value) : null

  if (!ct||!name||!expr) { toast('조합유형/계산식명/수식은 필수입니다', 'err'); return }
  try {
    const body = {
      comboType: ct, formulaName: name, formulaExpr: expr,
      variables: ['E','F','H','I','J'],
      constants: { reams_per_unit: rpu, mm_per_m: mmm, mimi_mm: mimi },
      decimalPlaces: dec, validFrom: new Date().toISOString().substring(0,10), note,
    }
    let res
    if (fid) {
      res = await fetch(API + '/klean-aps-api/pqs/formulas/' + fid, { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) })
    } else {
      res = await fetch(API + '/klean-aps-api/pqs/formulas', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) })
    }
    const data = await res.json()
    if (!data.success) { toast('저장 실패: ' + data.message, 'err'); return }
    toast('계산식 저장 완료', 'ok')
    pqsCloseFormulaModal()
    pqsLoadFormulas()
  } catch(e) { toast('오류: ' + e.message, 'err') }
}

// ══════════════════════════════════════════════════════════════
// 생산수량 시뮬레이션 (PQS) — 프론트엔드 (combo 계층)
// ══════════════════════════════════════════════════════════════

var _pqsViewTab         = 'card'
var _pqsComboTypeFilter = ''
var _pqsAllSims         = []
var _pqsCurrentCode     = ''      // 현재 편집 패널에 열린 pqsCode
var _pqsCurrentData     = null    // { header, combos, details, history }
var _pqsHdCurrentCode   = ''

// ── 뱃지 헬퍼 ──────────────────────────────────────────────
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
function _pqsJudgmentBadge(j) {
  if (j === 'shortage') return '<span style="display:inline-block;padding:1px 7px;border-radius:8px;font-size:10px;font-weight:700;background:#3b0f0f;color:#f87171;border:1px solid #ef444455;">부족</span>'
  if (j === 'surplus')  return '<span style="display:inline-block;padding:1px 7px;border-radius:8px;font-size:10px;font-weight:700;background:#052e1c;color:#34d399;border:1px solid #34d39955;">잉여</span>'
  return '<span style="display:inline-block;padding:1px 7px;border-radius:8px;font-size:10px;font-weight:700;background:#1e3a5f;color:#93c5fd;border:1px solid #3b82f655;">일치</span>'
}
function _pqsStatusBadge(st) {
  if (st === 'CONFIRMED') return '<span style="padding:2px 8px;border-radius:8px;font-size:10px;font-weight:700;background:#052e1c;color:#34d399;border:1px solid #34d39955;">확정</span>'
  if (st === 'SAVED')     return '<span style="padding:2px 8px;border-radius:8px;font-size:10px;font-weight:700;background:#1e3a5f;color:#93c5fd;border:1px solid #3b82f655;">저장</span>'
  return '<span style="padding:2px 8px;border-radius:8px;font-size:10px;font-weight:700;background:#292100;color:#fbbf24;border:1px solid #d9770655;">작성중</span>'
}

// ── 초기 로드 ──────────────────────────────────────────────
async function loadProdQtySim() {
  await pqsLoadSims()
}

// ── 목록 조회 ──────────────────────────────────────────────
async function pqsLoadSims() {
  try {
    const ct  = _pqsComboTypeFilter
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

// ── 조합유형 라디오 ─────────────────────────────────────────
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

// ── 뷰 탭 전환 ─────────────────────────────────────────────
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

// ── 카드형 뷰 ──────────────────────────────────────────────
function pqsRenderCardView() {
  const panel = document.getElementById('pqs-panel-card')
  if (!panel) return
  if (!_pqsAllSims.length) {
    panel.innerHTML = '<div style="color:var(--text-faint);text-align:center;padding:60px 0;font-size:13px;"><i class="fas fa-plus-circle" style="font-size:24px;margin-bottom:8px;display:block;color:#10b981;"></i><b>[지폭조합에서 불러오기]</b> 버튼으로 시뮬레이션을 시작하세요.</div>'
    return
  }
  panel.innerHTML = _pqsAllSims.map((h) => {
    const shortBadge = h.shortageCount > 0
      ? '<span style="padding:1px 6px;border-radius:8px;font-size:10px;background:#3b0f0f;color:#f87171;border:1px solid #ef444455;">부족 ' + h.shortageCount + '건</span>' : ''
    const recomboBadge = h.isRecombo
      ? '<span style="padding:1px 6px;border-radius:8px;font-size:10px;background:#292100;color:#fbbf24;border:1px solid #d9770655;">재조합</span>' : ''
    return `<div style="padding:12px 14px;border-radius:10px;border:1.5px solid var(--border);cursor:pointer;min-width:220px;transition:border-color .15s;"
      onclick="pqsOpenEdit('${h.pqsCode}')"
      onmouseenter="this.style.borderColor='#10b981'" onmouseleave="this.style.borderColor='var(--border)'">
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
        <b style="color:#10b981;font-size:13px;">${h.pqsCode}</b>
        ${_pqsComboTypeBadge(h.comboType)} ${_pqsStatusBadge(h.status)}
        ${shortBadge}${recomboBadge}
      </div>
      <div style="font-size:11px;color:var(--text-faint);margin-bottom:4px;" title="${(h.simCodes||[h.simCode]).join(', ')}">${(h.simCodes||[]).length>1 ? (h.simCodes[0]+' 외 '+(h.simCodes.length-1)+'건 병합') : (h.simCode||'')}</div>
      <div style="font-size:11px;color:var(--text-muted);">조합 <b style="color:#a78bfa;">${h.comboCount||0}개</b> | 오더 <b>${h.orderCount||0}건</b></div>
      <div style="font-size:11px;color:var(--text-faint);margin-top:4px;">${(h.createdAt||'').substring(0,16)}</div>
    </div>`
  }).join('')
}

// ── HD형 목록 ──────────────────────────────────────────────
function pqsRenderHdList() {
  const list = document.getElementById('pqs-hd-list')
  if (!list) return
  if (!_pqsAllSims.length) { list.innerHTML='<div class="empty-state">목록 없음</div>'; return }
  list.innerHTML = _pqsAllSims.map((h) => `
    <div id="pqs-hd-item-${h.pqsCode}"
      onclick="pqsHdSelect('${h.pqsCode}')"
      style="padding:10px 12px;cursor:pointer;border-bottom:1px solid var(--border);transition:background .1s;"
      onmouseenter="this.style.background='#0a2e1c'" onmouseleave="if('${h.pqsCode}'!==_pqsHdCurrentCode)this.style.background=''">
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
        <b style="color:#10b981;font-size:12px;">${h.pqsCode}</b>
        ${_pqsComboTypeBadge(h.comboType)} ${_pqsStatusBadge(h.status)}
      </div>
      <div style="font-size:10px;color:var(--text-faint);">${(h.simCodes||[]).length>1 ? (h.simCodes[0]+' 외 '+(h.simCodes.length-1)+'건') : (h.simCode||'')} | 조합 ${h.comboCount||0}개</div>
    </div>
  `).join('')
}

async function pqsHdSelect(code) {
  _pqsHdCurrentCode = code
  _pqsAllSims.forEach((h) => {
    const el = document.getElementById('pqs-hd-item-' + h.pqsCode)
    if (!el) return
    el.style.background = h.pqsCode === code ? '#052e1c' : ''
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

// ── 편집 패널 ──────────────────────────────────────────────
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
  const h      = data.header
  const combos = data.combos   || []
  const ds     = data.details  || []

  _setTxt('pqs-edit-code', h.pqsCode)
  _setTxt('pqs-edit-title', '생산수량 시뮬레이션 — ' + h.pqsCode)
  _setTxt('pqs-edit-subtitle', '참조: ' + ((h.simCodes||[]).length>1 ? (h.simCodes.length + '건 병합 (' + h.simCodes.join(', ') + ')') : (h.simCode||'')) + ' | 조합 ' + (h.comboCount||0) + '개 | 오더 ' + (h.orderCount||0) + '건')

  const simLink = document.getElementById('pqs-edit-simlink')
  if (simLink) {
    // 다중 세션: 링크를 세션 수만큼 렌더링 (각각 지폭조합 조회로 이동)
    var _codes = (h.simCodes && h.simCodes.length) ? h.simCodes : (h.simCode ? [h.simCode] : [])
    simLink.innerHTML = _codes.map(function(cd) {
      return '<span class="pqs-simlink-item" data-sim-code="' + _escHtml(cd) + '" style="cursor:pointer;text-decoration:underline;margin-right:8px;display:inline-block;">' + _escHtml(cd) + '</span>'
    }).join('')
    simLink.dataset.simCode = _codes[0] || ''
  }

  const sBadge = document.getElementById('pqs-edit-status-badge')
  if (sBadge) sBadge.outerHTML = _pqsStatusBadge(h.status).replace('span','span id="pqs-edit-status-badge"')
  const cBadge = document.getElementById('pqs-edit-combo-badge')
  if (cBadge) cBadge.outerHTML = _pqsComboTypeBadge(h.comboType).replace('span','span id="pqs-edit-combo-badge"')

  // ★ 호기·평량: combos 첫 번째 조합값 표시 (header에는 없음)
  const firstCombo = combos[0] || {}
  _setTxt('pqs-edit-machine', firstCombo.machineNo || '-')
  _setTxt('pqs-edit-bw', firstCombo.basisWeight ? firstCombo.basisWeight + 'g/m²' : '-')
  _setTxt('pqs-edit-jwidth', firstCombo.jumboWidth ? firstCombo.jumboWidth + 'mm' : '-')
  _setTxt('pqs-edit-loss', firstCombo.lossRate ? firstCombo.lossRate + '%' : '-')

  // ★ 공통 변수 영역: 조합이 1개이면 해당 combo 값 표시, 여러 조합이면 "조합별" 안내
  const meterInp = document.getElementById('pqs-inp-meter')
  const rollInp  = document.getElementById('pqs-inp-roll')
  const varArea  = document.getElementById('pqs-formula-info')
  if (combos.length === 1 && meterInp && rollInp) {
    meterInp.value = String(firstCombo.meterVal || 7000)
    rollInp.value  = String(firstCombo.rollCount || 1)
    meterInp.style.display = ''; rollInp.style.display = ''
  } else if (meterInp && rollInp) {
    // 여러 조합 → 공통 입력 숨기고 조합 블록에서 개별 입력
    meterInp.style.display = 'none'; rollInp.style.display = 'none'
    const mLabel = meterInp.previousElementSibling
    const rLabel = rollInp.previousElementSibling
    if (mLabel) mLabel.style.display = 'none'
    if (rLabel) rLabel.style.display = 'none'
  }
  if (varArea) varArea.textContent = combos.length > 1 ? '※ 조합이 ' + combos.length + '개입니다. 아래 조합 블록에서 개별 설정하세요.' : ''

  // ★ 조합 블록을 pqs-edit-body 컨테이너에 렌더링
  const editBody = document.getElementById('pqs-edit-body')
  if (editBody) editBody.innerHTML = pqsRenderComboBlocks(combos, ds, h)

  // 재조합 버튼
  const recBtn = document.getElementById('pqs-btn-recombine')
  if (recBtn) recBtn.style.display = h.shortageCount > 0 ? 'inline-flex' : 'none'
  const addBtn = document.getElementById('pqs-btn-additional')
  if (addBtn) addBtn.style.display = h.shortageCount > 0 ? 'inline-flex' : 'none'

  // 전체 합계 바
  pqsRenderGlobalSummary(h)
}

// ── 조합 블록 렌더링 (★ 핵심: 조합마다 독립 변수 입력) ──
function pqsRenderComboBlocks(combos, details, header) {
  if (!combos.length) return '<div class="empty-state" style="padding:40px 0;">조합 없음</div>'
  const isConfirmed = header.status === 'CONFIRMED'

  return combos.map((c) => {
    const comboDetails = details.filter((d) => d.comboId === c.id)
    const mV = Number(c.meterVal  || 7000)
    const rC = Number(c.rollCount || 1)
    const manualM = c.isManualMeter ? '<span style="padding:1px 5px;border-radius:6px;font-size:9px;background:#2e1065;color:#a78bfa;border:1px solid #7c3aed55;">수동</span>' : ''
    const manualR = c.isManualRoll  ? '<span style="padding:1px 5px;border-radius:6px;font-size:9px;background:#2e1065;color:#a78bfa;border:1px solid #7c3aed55;">수동</span>' : ''
    const showAutoBtn = (c.isManualMeter || c.isManualRoll) && !isConfirmed
      ? `<button onclick="pqsResetComboVars(${c.id})" style="padding:2px 8px;font-size:10px;border-radius:5px;border:1px solid #6b7280;background:var(--bg-input);color:#9ca3af;cursor:pointer;"><i class="fas fa-undo" style="font-size:9px;"></i> 자동값으로 되돌리기</button>` : ''

    // ★ 평량별 생산길이 한도 힌트 생성
    const pll = c.prodLenLimits || {}
    const rollLim  = pll.roll  || null   // { maxLen }
    const sheetLim = pll.sheet || null   // { minLen, maxLen }
    // combo_type 판단: roll 계열이면 length_limits(점보롤), sheet 계열이면 sheet_limits
    const isRollType = (c.comboType || '').toLowerCase() !== 'sheet'
    // 표시할 min/max: roll이면 최대만, sheet이면 최소·최대
    let limMinLen = null
    let limMaxLen = null
    if (isRollType && rollLim) {
      limMaxLen = rollLim.maxLen
    } else if (!isRollType && sheetLim) {
      limMinLen = sheetLim.minLen
      limMaxLen = sheetLim.maxLen
    } else if (rollLim) {
      limMaxLen = rollLim.maxLen
    } else if (sheetLim) {
      limMinLen = sheetLim.minLen
      limMaxLen = sheetLim.maxLen
    }
    // 현재값이 범위 내인지 체크 (초기 렌더 시)
    const meterOutOfRange = (limMaxLen !== null && mV > limMaxLen) || (limMinLen !== null && mV < limMinLen)
    // 힌트 문자열 조합
    let limHintHtml = ''
    if (limMinLen !== null && limMaxLen !== null) {
      const minOk = mV >= limMinLen
      const maxOk = mV <= limMaxLen
      limHintHtml = `<span id="pqs-lim-hint-${c.id}" style="font-size:10px;padding:2px 7px;border-radius:5px;` +
        `background:${meterOutOfRange?'#3b0f0f':'#0a2e1a'};color:${meterOutOfRange?'#f87171':'#34d399'};` +
        `border:1px solid ${meterOutOfRange?'#ef4444':'#34d39966'};white-space:nowrap;" ` +
        `title="${c.basisWeight}g/㎡ 기준 생산길이 범위">` +
        `<i class="fas fa-ruler-horizontal" style="font-size:9px;margin-right:3px;"></i>` +
        `${limMinLen.toLocaleString()}~${limMaxLen.toLocaleString()}m` +
        `${meterOutOfRange ? ' ⚠' : ''}</span>`
    } else if (limMaxLen !== null) {
      const maxOk = mV <= limMaxLen
      limHintHtml = `<span id="pqs-lim-hint-${c.id}" style="font-size:10px;padding:2px 7px;border-radius:5px;` +
        `background:${!maxOk?'#3b0f0f':'#0a2e1a'};color:${!maxOk?'#f87171':'#34d399'};` +
        `border:1px solid ${!maxOk?'#ef4444':'#34d39966'};white-space:nowrap;" ` +
        `title="${c.basisWeight}g/㎡ 기준 최대 생산길이">` +
        `<i class="fas fa-ruler-horizontal" style="font-size:9px;margin-right:3px;"></i>` +
        `최대 ${limMaxLen.toLocaleString()}m` +
        `${!maxOk ? ' ⚠' : ''}</span>`
    }
    // data 속성으로 한도값 저장 (실시간 업데이트용)
    const limDataAttr = `data-lim-min="${limMinLen??''}" data-lim-max="${limMaxLen??''}"`

    // 조합 집계
    const shortBadge = c.shortageCount > 0
      ? `<span style="padding:1px 6px;border-radius:8px;font-size:10px;background:#3b0f0f;color:#f87171;border:1px solid #ef444455;">부족 ${c.shortageCount}건</span>` : ''
    const surpBadge = c.surplusCount > 0
      ? `<span style="padding:1px 6px;border-radius:8px;font-size:10px;background:#052e1c;color:#34d399;border:1px solid #34d39955;">잉여 ${c.surplusCount}건</span>` : ''

    const detailRows = comboDetails.map((d, i) => {
      const hasH = d.paperHeight && d.paperHeight > 0
      const effectiveMeter = d.meterVal  != null ? d.meterVal  : mV
      const effectiveRoll  = d.rollCount != null ? d.rollCount : rC
      const isInd = d.isIndividual

      // 지장(E) 셀
      let heightCell
      if (!hasH) {
        heightCell = `<input type="number" min="1" placeholder="입력" style="width:58px;padding:2px 4px;border-radius:4px;border:1px dashed #f59e0b;background:#1a1000;color:#fbbf24;font-size:10px;text-align:right;" onchange="pqsSetHeight(${d.id},this.value)" title="지장(mm)을 입력하면 예상수량이 자동 계산됩니다">`
      } else {
        heightCell = `<span style="color:#fbbf24;">${(d.paperHeight||0).toLocaleString()}</span><span style="font-size:9px;color:var(--text-faint);">mm</span>`
      }

      // 미터수(I) 셀 — 개별값 여부 표시
      const meterCell = isInd
        ? `<span style="color:#a78bfa;font-weight:700;">${effectiveMeter.toLocaleString()}</span><span style="font-size:9px;margin-left:2px;padding:1px 3px;border-radius:4px;background:#2e1065;color:#a78bfa;">개별</span>`
        : `<span style="color:var(--text-faint);">${effectiveMeter.toLocaleString()}</span>`
      // 반영롤수(J) 셀
      const rollCell = isInd
        ? `<span style="color:#a78bfa;font-weight:700;">${effectiveRoll}</span>`
        : `<span style="color:var(--text-faint);">${effectiveRoll}</span>`

      // 예상수량(K), 부족수량(L), 판정
      let kCell, lCell, judgCell
      if (!hasH) {
        kCell    = '<span style="color:#f59e0b;font-size:10px;">지장필요</span>'
        lCell    = '<span style="color:var(--text-faint);">-</span>'
        judgCell = '<span style="color:#f59e0b;font-size:10px;padding:1px 5px;border-radius:4px;border:1px dashed #f59e0b;">지장없음</span>'
      } else {
        const eq = d.expectedQty != null ? Number(d.expectedQty) : 0
        const lq = d.shortageQty != null ? Number(d.shortageQty) : 0
        kCell = `<span style="font-weight:700;color:#38bdf8;">${eq.toFixed(2)}</span><span style="font-size:9px;color:var(--text-faint);">R</span>`
        const lColor = lq < -0.001 ? '#f87171' : lq > 0.001 ? '#34d399' : '#93c5fd'
        lCell = `<span style="font-weight:700;color:${lColor};">${lq.toFixed(2)}</span><span style="font-size:9px;color:var(--text-faint);">R</span>`
        judgCell = _pqsJudgmentBadge(d.judgment)
      }

      // 개별수정 버튼 (판정이 있을 때만, 확정 전)
      const indBtn = !isConfirmed && hasH
        ? `<button onclick="pqsEditIndividual(${d.id},${c.id})" style="padding:2px 6px;font-size:9px;border-radius:4px;border:1px solid var(--border);background:${isInd?'#2e1065':'var(--bg-input)'};color:${isInd?'#a78bfa':'var(--text-muted)'};cursor:pointer;" title="이 라인에만 다른 미터수/롤수 적용">${isInd?'개별값':'개별'}</button>`
        : (isInd ? '<span style="font-size:9px;padding:1px 4px;border-radius:4px;background:#2e1065;color:#a78bfa;">개별</span>' : '')

      // data-* 속성: 실시간 클라이언트 계산에 사용
      const trData = [
        `data-detail-id="${d.id}"`,
        `data-combo-id="${c.id}"`,
        `data-ph="${d.paperHeight||0}"`,
        `data-oqr="${d.orderQtyR||0}"`,
        `data-pk="${d.pokCount||1}"`,
        `data-individual="${d.isIndividual?1:0}"`,
        `data-ind-meter="${d.meterVal!=null?d.meterVal:''}"`,
        `data-ind-roll="${d.rollCount!=null?d.rollCount:''}"`,
      ].join(' ')
      return `<tr ${trData}>
        <td class="center" style="color:var(--text-faint);font-size:11px;">${i+1}</td>
        <td style="font-size:11px;">${d.sapOrderNo||''}</td>
        <td class="center" style="font-size:10px;color:var(--text-faint);">${d.sapItemNo||''}</td>
        <td style="font-size:10px;color:var(--text-faint);max-width:80px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${d.customerName||''}">${d.customerName||''}</td>
        <td class="num">${(d.paperWidth||0).toLocaleString()}<span style="font-size:9px;color:var(--text-faint);">mm</span></td>
        <td class="num">${heightCell}</td>
        <td class="num">${(d.orderQtyR||0).toFixed(0)}<span style="font-size:9px;color:var(--text-faint);">R</span></td>
        <td class="center" style="font-weight:700;color:${(d.pokCount||1)>1?'#a78bfa':'var(--text)'};">${d.pokCount||1}${(d.pokCount||1)>1?'<span style="font-size:9px;color:var(--text-faint);">배폭</span>':''}</td>
        <td class="num" data-cell="meter-${d.id}">${meterCell}<span style="font-size:9px;color:var(--text-faint);">m</span></td>
        <td class="center" data-cell="roll-${d.id}">${rollCell}<span style="font-size:9px;color:var(--text-faint);">롤</span></td>
        <td class="num" data-cell="expected-${d.id}">${kCell}</td>
        <td class="num" data-cell="shortage-${d.id}">${lCell}</td>
        <td class="center" data-cell="judgment-${d.id}">${judgCell}</td>
        <td class="center">${indBtn}</td>
      </tr>`
    }).join('')

    return `<div style="margin-bottom:20px;border:2px solid #7c3aed55;border-radius:10px;overflow:hidden;">
      <!-- 조합 헤더 -->
      <div style="background:linear-gradient(135deg,#1a0a3e,#0d1a30);padding:10px 14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <span style="font-weight:800;font-size:15px;color:#a78bfa;">${c.comboKey}</span>
        <span style="font-size:11px;color:var(--text-faint);">호기: <b style="color:var(--text);">${c.machineNo||'-'}</b></span>
        <span style="font-size:11px;color:var(--text-faint);">평량: <b style="color:var(--text);">${c.basisWeight||0}g/m²</b></span>
        <span style="font-size:11px;color:var(--text-faint);">합계지폭: <b style="color:var(--text);">${(c.jumboWidth||0).toLocaleString()}mm</b></span>
        <span style="font-size:11px;color:var(--text-faint);">Loss: <b style="color:var(--text);">${(c.lossRate||0).toFixed(2)}%</b></span>
        ${shortBadge}${surpBadge}
        <span style="margin-left:auto;font-size:11px;color:var(--text-faint);">예상합계: <b style="color:#38bdf8;">${(c.totalExpectedQty||0).toFixed(2)}R</b></span>
      </div>
      <!-- 변수 입력 -->
      ${!isConfirmed ? `
      <div id="pqs-var-row-${c.id}" style="background:#0d1a30;padding:8px 14px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;border-top:1px solid #7c3aed33;border-bottom:1px solid #7c3aed33;" ${limDataAttr}>
        <span style="font-size:11px;color:#a78bfa;font-weight:700;"><i class="fas fa-sliders-h" style="margin-right:4px;"></i>공통 변수 설정</span>
        <label style="display:flex;align-items:center;gap:6px;font-size:11px;color:var(--text-muted);">
          미터수(I):
          <input type="number" id="pqs-inp-meter-${c.id}" value="${mV}" min="1" step="100"
            style="width:80px;padding:3px 6px;border-radius:5px;border:1px solid ${meterOutOfRange?'#ef4444':'#7c3aed'};background:#12082a;color:${meterOutOfRange?'#f87171':'#a78bfa'};font-size:12px;font-weight:700;text-align:right;"
            oninput="pqsOnComboVarInput(${c.id})" title="미터수(I)">
          ${manualM}
          ${limHintHtml}
          ${c.meterAuto ? '<span style="font-size:10px;color:var(--text-faint);">(자동: ' + c.meterAuto + 'm)</span>' : ''}
        </label>
        <label style="display:flex;align-items:center;gap:6px;font-size:11px;color:var(--text-muted);">
          반영롤수(J):
          <input type="number" id="pqs-inp-roll-${c.id}" value="${rC}" min="1" step="1"
            style="width:55px;padding:3px 6px;border-radius:5px;border:1px solid #7c3aed;background:#12082a;color:#a78bfa;font-size:12px;font-weight:700;text-align:right;"
            oninput="pqsOnComboVarInput(${c.id})" title="반영롤수(J)">
          ${manualR}
          ${c.rollCountAuto ? '<span style="font-size:10px;color:var(--text-faint);">(자동: ' + c.rollCountAuto + '롤)</span>' : ''}
        </label>
        <div id="pqs-combo-var-err-${c.id}" style="display:none;color:#f87171;font-size:10px;"></div>
        ${showAutoBtn}
      </div>` : `
      <div style="background:#0d1a30;padding:6px 14px;display:flex;align-items:center;gap:14px;font-size:12px;color:#e2e8f0;border-top:1px solid #7c3aed33;border-bottom:1px solid #7c3aed33;">
        <span><i class="fas fa-lock" style="font-size:10px;color:#94a3b8;margin-right:4px;"></i><b style="color:#f1f5f9;">확정됨</b></span>
        <span>미터수(I): <b style="color:#38bdf8;">${mV.toLocaleString()}m</b> ${manualM}</span>
        <span>반영롤수(J): <b style="color:#38bdf8;">${rC}롤</b> ${manualR}</span>
        ${limHintHtml}
      </div>`}
      <!-- 오더 라인 테이블 — 엑셀 양식 기준: 지폭조합번호|평량|지폭(C)|지종|지장(E)|수량(F)|지폭(조합)|폭수(H)|미터수(I)|반영롤수(J)|예상수량(K)|부족수량(L) -->
      <div style="overflow-x:auto;padding:0 2px;">
        <table class="data-table" style="min-width:860px;font-size:11px;">
          <thead><tr>
            <th class="center" style="width:32px;">#</th>
            <th style="min-width:90px;">오더번호</th>
            <th class="center" style="width:50px;">항목</th>
            <th style="min-width:80px;">납품처</th>
            <th class="num" style="width:68px;">지폭(C)</th>
            <th class="num" style="width:72px;color:#fbbf24;">지장(E)</th>
            <th class="num" style="width:60px;">수량(F)</th>
            <th class="center" style="width:52px;">폭수(H)</th>
            <th class="num" style="width:68px;color:var(--text-faint);">미터수(I)</th>
            <th class="center" style="width:52px;color:var(--text-faint);">롤수(J)</th>
            <th class="num" style="width:72px;color:#38bdf8;">예상수량(K)</th>
            <th class="num" style="width:72px;">부족수량(L)</th>
            <th class="center" style="width:56px;">판정</th>
            <th class="center" style="width:60px;">개별</th>
          </tr></thead>
          <tbody>${detailRows}</tbody>
        </table>
      </div>
    </div>`
  }).join('')
}

// ── 전체 합계 바 ───────────────────────────────────────────
function pqsRenderGlobalSummary(h) {
  const bar = document.getElementById('pqs-summary-bar')
  if (!bar) return
  bar.style.display = 'block'
  _setTxt('pqs-sum-order',    (h.totalOrderQty||0).toFixed(2) + ' R')
  _setTxt('pqs-sum-expected', (h.totalExpectedQty||0).toFixed(2) + ' R')
  const sumEl = document.getElementById('pqs-sum-shortage')
  if (sumEl) {
    const v = h.totalShortage || 0
    const c = v < -0.001 ? '#f87171' : v > 0.001 ? '#34d399' : '#93c5fd'
    sumEl.style.color = c
    sumEl.textContent = v.toFixed(2) + ' R'
  }
  const jEl = document.getElementById('pqs-judgment-counts')
  if (jEl) jEl.innerHTML = `
    <span style="color:#f87171;">부족 <b>${h.shortageCount||0}</b>건</span>
    <span style="color:#34d399;">잉여 <b>${h.surplusCount||0}</b>건</span>
    <span style="color:#93c5fd;">일치 <b>${h.exactCount||0}</b>건</span>
  `
}

// ── 조합 변수 변경 (타이머 디바운스) ─────────────────────
var _pqsVarTimers = {}
// ── 클라이언트 실시간 계산 (API 저장 전 즉각 표시) ──────────────
function _pqsJudgmentBadgeHtml(j) {
  if (j === 'shortage') return '<span style="padding:1px 6px;border-radius:8px;font-size:10px;background:#3b0f0f;color:#f87171;border:1px solid #ef444455;">부족</span>'
  if (j === 'surplus')  return '<span style="padding:1px 6px;border-radius:8px;font-size:10px;background:#052e1c;color:#34d399;border:1px solid #34d39955;">잉여</span>'
  return '<span style="padding:1px 6px;border-radius:8px;font-size:10px;background:#0c1a2e;color:#93c5fd;border:1px solid #3b82f655;">일치</span>'
}

function pqsLiveRecalcCombo(comboId, newMeter, newRoll) {
  const combo = (_pqsCurrentData?.combos || []).find((c) => c.id === comboId)
  if (!combo) return
  const consts   = combo.formulaConstants || { reams_per_unit: 500, mm_per_m: 1000 }
  const mmPerM   = Number(consts.mm_per_m || 1000)
  const rpu      = Number(consts.reams_per_unit || 500)
  // 이 조합의 모든 <tr> 순회
  const rows = document.querySelectorAll(`tr[data-combo-id="${comboId}"]`)
  rows.forEach(tr => {
    const ph    = Number(tr.dataset.ph  || 0)
    const oqr   = Number(tr.dataset.oqr || 0)
    const pk    = Number(tr.dataset.pk  || 1)
    const isInd = tr.dataset.individual === '1'
    const did   = tr.dataset.detailId
    if (!did) return
    // 개별 라인은 자체 미터수/롤수 사용
    const effMeter = isInd && tr.dataset.indMeter ? Number(tr.dataset.indMeter) : newMeter
    const effRoll  = isInd && tr.dataset.indRoll  ? Number(tr.dataset.indRoll)  : newRoll
    // 미터수·롤수 셀 즉각 반영 (개별 라인 제외)
    if (!isInd) {
      const mCell = document.querySelector(`[data-cell="meter-${did}"]`)
      const rCell = document.querySelector(`[data-cell="roll-${did}"]`)
      if (mCell) mCell.innerHTML = `<span style="color:var(--text-faint);">${effMeter.toLocaleString()}</span><span style="font-size:9px;color:var(--text-faint);">m</span>`
      if (rCell) rCell.innerHTML = `<span style="color:var(--text-faint);">${effRoll}</span><span style="font-size:9px;color:var(--text-faint);">롤</span>`
    }
    // 지장 없으면 K/L/판정 계산 불가
    if (ph <= 0) return
    const sheets = effMeter * mmPerM / ph
    const eq     = Math.round(sheets / rpu * effRoll * pk * 100) / 100
    const sq     = Math.round((eq - oqr) * 100) / 100
    const j      = Math.abs(sq) < 0.005 ? 'exact' : sq > 0 ? 'surplus' : 'shortage'
    const lColor = sq < -0.001 ? '#f87171' : sq > 0.001 ? '#34d399' : '#93c5fd'
    const kEl = document.querySelector(`[data-cell="expected-${did}"]`)
    const lEl = document.querySelector(`[data-cell="shortage-${did}"]`)
    const jEl = document.querySelector(`[data-cell="judgment-${did}"]`)
    if (kEl) kEl.innerHTML = `<span style="font-weight:700;color:#38bdf8;">${eq.toFixed(2)}</span><span style="font-size:9px;color:var(--text-faint);">R</span>`
    if (lEl) lEl.innerHTML = `<span style="font-weight:700;color:${lColor};">${sq.toFixed(2)}</span><span style="font-size:9px;color:var(--text-faint);">R</span>`
    if (jEl) jEl.innerHTML = _pqsJudgmentBadgeHtml(j)
  })
}

function pqsOnComboVarInput(comboId) {
  // ① 즉각 클라이언트 계산 (서버 저장 전 실시간 표시)
  const mInp = document.getElementById('pqs-inp-meter-' + comboId)
  const rInp = document.getElementById('pqs-inp-roll-'  + comboId)
  if (mInp && rInp) {
    const m = Number(mInp.value)
    const r = Number(rInp.value)
    if (m > 0 && Number.isInteger(r) && r >= 1) {
      pqsLiveRecalcCombo(comboId, m, r)
      // ★ 생산길이 한도 힌트 실시간 업데이트
      const varRow = document.getElementById('pqs-var-row-' + comboId)
      const limHint = document.getElementById('pqs-lim-hint-' + comboId)
      if (varRow && limHint) {
        const limMin = varRow.dataset.limMin ? Number(varRow.dataset.limMin) : null
        const limMax = varRow.dataset.limMax ? Number(varRow.dataset.limMax) : null
        const outMin = limMin !== null && m < limMin
        const outMax = limMax !== null && m > limMax
        const outOfRange = outMin || outMax
        // 힌트 배지 색상 갱신
        limHint.style.background = outOfRange ? '#3b0f0f' : '#0a2e1a'
        limHint.style.color      = outOfRange ? '#f87171' : '#34d399'
        limHint.style.borderColor= outOfRange ? '#ef4444' : '#34d39966'
        // 경고 아이콘 토글
        const baseText = limHint.textContent?.replace(' ⚠', '') || ''
        limHint.innerHTML = limHint.innerHTML.replace(/ ⚠$/, '') + (outOfRange ? ' ⚠' : '')
        // 입력창 테두리·색상 갱신
        mInp.style.borderColor = outOfRange ? '#ef4444' : '#7c3aed'
        mInp.style.color       = outOfRange ? '#f87171' : '#a78bfa'
      }
    }
  }
  // ② 800ms 후 서버 저장 (기존 로직)
  clearTimeout(_pqsVarTimers[comboId])
  _pqsVarTimers[comboId] = setTimeout(() => pqsOnComboVarChange(comboId), 800)
}

async function pqsOnComboVarChange(comboId) {
  const mInp = document.getElementById('pqs-inp-meter-' + comboId)
  const rInp = document.getElementById('pqs-inp-roll-'  + comboId)
  const errEl= document.getElementById('pqs-combo-var-err-' + comboId)
  if (!mInp || !rInp) return
  const m = Number(mInp.value)
  const r = Number(rInp.value)
  if (m <= 0) {
    if (errEl) { errEl.style.display='block'; errEl.textContent='미터수는 0보다 커야 합니다.' }; return
  }
  if (!Number.isInteger(r) || r < 1) {
    if (errEl) { errEl.style.display='block'; errEl.textContent='반영롤수는 1 이상의 정수여야 합니다.' }; return
  }
  if (errEl) errEl.style.display='none'
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/combos/' + comboId + '/vars', {
      method: 'PATCH',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ meterVal: m, rollCount: r }),
    })
    const data = await res.json()
    if (!data.success) { if(errEl){errEl.style.display='block';errEl.textContent='저장 실패: '+data.message}; return }
    _pqsCurrentData = { ...(_pqsCurrentData||{}), header: data.header, combos: data.combos, details: data.details }
    pqsPopulateEditPanel(_pqsCurrentData)
    if (data.alerts && data.alerts.length) {
      const msgs = data.alerts.map((a) => {
        const bf = {shortage:'부족',surplus:'잉여',exact:'일치'}[a.before]||a.before
        const af = {shortage:'부족',surplus:'잉여',exact:'일치'}[a.after]||a.after
        return `${a.seonCode}: ${bf} → ${af}`
      })
      toast('판정 변경 알림: ' + msgs.join(', '), 'info', 5000)
    }
  } catch(e) { if(errEl){errEl.style.display='block';errEl.textContent='통신 오류: '+e.message} }
}

async function pqsResetComboVars(comboId) {
  if (!confirm('조합 자동 제안값으로 되돌리겠습니까? (개별 수정 라인도 초기화됩니다)')) return
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/combos/' + comboId + '/reset-vars', { method: 'PATCH' })
    const data = await res.json()
    if (!data.success) { toast('되돌리기 실패: ' + data.message, 'err'); return }
    _pqsCurrentData = { ...(_pqsCurrentData||{}), header: data.header, combos: data.combos, details: data.details }
    pqsPopulateEditPanel(_pqsCurrentData)
    toast('자동 제안값으로 초기화되었습니다.', 'ok')
  } catch(e) { toast('오류: ' + e.message, 'err') }
}

// ── 지장 입력 ──────────────────────────────────────────────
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
    _pqsCurrentData = { ...(_pqsCurrentData||{}), header: data.header, combos: data.combos, details: data.details }
    pqsPopulateEditPanel(_pqsCurrentData)
    toast('지장 입력 완료 — 예상수량 재계산됨', 'ok')
  } catch(e) { toast('오류: ' + e.message, 'err') }
}

// ── 개별 라인 수정 ─────────────────────────────────────────
function pqsEditIndividual(detailId, comboId) {
  const d = (_pqsCurrentData?.details || []).find((x) => x.id === detailId)
  const c = (_pqsCurrentData?.combos  || []).find((x) => x.id === comboId)
  if (!d || !c) return
  const curM = d.meterVal  != null ? d.meterVal  : c.meterVal
  const curR = d.rollCount != null ? d.rollCount : c.rollCount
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
  }).then((res) => res.json()).then((data) => {
    if (!data.success) { toast('저장 실패: ' + data.message, 'err'); return }
    _pqsCurrentData = { ...(_pqsCurrentData||{}), header: data.header, combos: data.combos, details: data.details }
    pqsPopulateEditPanel(_pqsCurrentData)
    toast(`[${d.seonCode}] 개별값 적용 완료`, 'ok')
    if (data.alert) {
      const bf = {shortage:'부족',surplus:'잉여',exact:'일치'}[data.alert.before]||data.alert.before
      const af = {shortage:'부족',surplus:'잉여',exact:'일치'}[data.alert.after]||data.alert.after
      toast(`판정 변경: ${data.alert.seonCode} ${bf} → ${af}`, 'info', 4000)
    }
  }).catch((e) => toast('오류: ' + e.message, 'err'))
}

// ── 저장·확정·삭제 ─────────────────────────────────────────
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
  if (!confirm('[' + _pqsCurrentCode + '] 생산수량 시뮬레이션을 확정하시겠습니까? 확정 후에는 수정이 불가합니다.')) return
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
  if (!confirm('[' + _pqsCurrentCode + '] 시뮬레이션을 삭제하시겠습니까? 삭제 후 복구할 수 없습니다.')) return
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

// ── 수정이력 모달 ──────────────────────────────────────────
async function pqsOpenHistory() {
  const modal = document.getElementById('pqs-history-modal')
  if (modal) modal.style.display='flex'
  const codeEl = document.getElementById('pqs-history-code')
  if (codeEl) codeEl.textContent = _pqsCurrentCode
  const hist = _pqsCurrentData?.history || []
  const tbody= document.getElementById('pqs-history-tbody')
  if (!tbody) return
  if (!hist.length) { tbody.innerHTML='<tr><td colspan="8" class="empty-state">수정 이력 없음</td></tr>'; return }
  tbody.innerHTML = hist.map((r) => {
    const fLabel = r.fieldName === 'meter_val' ? '미터수(m)' : r.fieldName === 'roll_count' ? '반영롤수' : r.fieldName === 'combo_move' ? '조합 이동(조합#)' : r.fieldName
    const comboLabel = r.comboId ? '조합#' + r.comboId : '-'
    const targetLabel = r.detailId ? '라인#' + r.detailId : comboLabel + ' 공통'
    const bf = {shortage:'부족',surplus:'잉여',exact:'일치'}[r.judgmentBefore]||r.judgmentBefore||'-'
    const af = {shortage:'부족',surplus:'잉여',exact:'일치'}[r.judgmentAfter] ||r.judgmentAfter ||'-'
    return `<tr>
      <td style="font-size:11px;">${r.modifiedAt||''}</td>
      <td style="font-size:11px;">${targetLabel}</td>
      <td>${fLabel}</td>
      <td class="num">${Number(r.oldVal).toLocaleString()}</td>
      <td class="num"><b style="color:#38bdf8;">${Number(r.newVal).toLocaleString()}</b></td>
      <td class="num" style="color:var(--text-faint);">${r.autoSuggested!=null?Number(r.autoSuggested).toLocaleString():'-'}</td>
      <td>${r.modifiedBy||''}</td>
      <td class="center" style="font-size:10px;">${bf!=='-'?bf+'→'+af:'-'}</td>
    </tr>`
  }).join('')
}
function pqsCloseHistory() {
  const modal = document.getElementById('pqs-history-modal')
  if (modal) modal.style.display='none'
}

// ── 지폭조합 선택 모달 (다중 선택: 같은 조합유형끼리 병합) ─────────────
var _pqsSelectedSimCodes = []   // 선택된 simCode 목록 (선택 순서 유지, 첫 번째 = 대표)
var _pqsSrcSessions = {}        // simCode → session
async function pqsOpenSourceModal() {
  const modal = document.getElementById('pqs-source-modal')
  if (modal) modal.style.display='flex'
  _pqsSelectedSimCodes = []
  _pqsUpdateSourceSelInfo()
  await pqsLoadSourceSessions()
}
function pqsCloseSourceModal() {
  const modal = document.getElementById('pqs-source-modal')
  if (modal) modal.style.display='none'
  _pqsSelectedSimCodes = []
}
async function pqsLoadSourceSessions() {
  const ct = (document.getElementById('pqs-src-combo-type'))?.value || ''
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
    _pqsSrcSessions = {}
    data.sessions.forEach(function(s) { _pqsSrcSessions[s.simCode] = s })
    // 필터 변경 시 목록에 없는 선택은 해제
    _pqsSelectedSimCodes = _pqsSelectedSimCodes.filter(function(c) { return !!_pqsSrcSessions[c] })
    tbody.innerHTML = data.sessions.map(function(s) {
      var used = (s.usedByPqs || [])
      var usedHtml = used.length
        ? ' <span style="padding:1px 6px;border-radius:8px;font-size:10px;background:#fef3c7;color:#92400e;border:1px solid #f59e0b;">사용중 ' + _escHtml(used.join(', ')) + '</span>'
        : ''
      return '<tr id="pqs-src-row-' + _escHtml(s.simCode) + '" data-sim="' + _escHtml(s.simCode) + '" onclick="pqsToggleSourceSession(\'' + s.simCode + '\')" style="cursor:' + (used.length?'not-allowed':'pointer') + ';' + (used.length?'opacity:.55;':'') + '">' +
        '<td class="center"><input type="checkbox" name="pqs-src-chk" value="' + _escHtml(s.simCode) + '"' + (used.length?' disabled':'') + ' onclick="event.stopPropagation()" onchange="pqsToggleSourceSession(\'' + s.simCode + '\', this.checked)"></td>' +
        '<td><b style="color:#6d28d9;">' + _escHtml(s.simCode) + '</b>' + usedHtml + '</td>' +
        '<td class="center">' + _pqsComboTypeBadge(s.comboType) + '</td>' +
        '<td class="center">' + (s.machineNo||'') + '</td>' +
        '<td class="num">' + (s.basisWeight||0) + 'g</td>' +
        '<td class="num">' + (s.detailCount||0) + '</td>' +
        '<td style="font-size:11px;">' + (s.confirmedAt||s.createdAt||'') + '</td>' +
      '</tr>'
    }).join('')
    _pqsRefreshSourceChecks()
  } catch(e) { if(tbody) tbody.innerHTML='<tr><td colspan="7" class="empty-state">오류: '+e.message+'</td></tr>' }
}
// 행 클릭/체크박스 토글 (forceChecked: 체크박스 직접 조작 시 값 전달)
function pqsToggleSourceSession(code, forceChecked) {
  var s = _pqsSrcSessions[code]
  if (!s) return
  if ((s.usedByPqs || []).length) { toast('이미 진행 중인 PQS(' + s.usedByPqs.join(', ') + ')에서 사용 중인 세션입니다', 'err'); _pqsRefreshSourceChecks(); return }
  var idx = _pqsSelectedSimCodes.indexOf(code)
  var want = (typeof forceChecked === 'boolean') ? forceChecked : (idx < 0)
  if (want && idx < 0) {
    // 조합유형 동일 검증 (이미 선택된 세션과 다르면 거부)
    if (_pqsSelectedSimCodes.length) {
      var base = _pqsSrcSessions[_pqsSelectedSimCodes[0]]
      if (base && base.comboType !== s.comboType) {
        toast('조합유형이 같은 세션만 함께 선택할 수 있습니다 (' + base.comboType + ' ≠ ' + s.comboType + ')', 'err')
        _pqsRefreshSourceChecks()
        return
      }
    }
    _pqsSelectedSimCodes.push(code)
  } else if (!want && idx >= 0) {
    _pqsSelectedSimCodes.splice(idx, 1)
  }
  _pqsRefreshSourceChecks()
}
function _pqsRefreshSourceChecks() {
  var baseType = _pqsSelectedSimCodes.length ? (_pqsSrcSessions[_pqsSelectedSimCodes[0]] || {}).comboType : ''
  document.querySelectorAll('input[name="pqs-src-chk"]').forEach(function(chk) {
    var sel = _pqsSelectedSimCodes.indexOf(chk.value) >= 0
    chk.checked = sel
    var s = _pqsSrcSessions[chk.value] || {}
    var used = (s.usedByPqs || []).length > 0
    var mismatch = !!baseType && s.comboType !== baseType
    chk.disabled = used || (mismatch && !sel)
    var row = chk.closest('tr')
    if (row) {
      row.style.background = sel ? '#dcfce7' : ''
      row.style.color = sel ? '#14532d' : ''
      row.querySelectorAll('td').forEach(function(td){ td.style.color = sel ? '#14532d' : '' })
      var cb = row.querySelector('b'); if (cb) cb.style.color = sel ? '#5b21b6' : '#6d28d9'
      row.style.opacity = (used || (mismatch && !sel)) ? '.5' : ''
      row.style.cursor = (used || (mismatch && !sel)) ? 'not-allowed' : 'pointer'
    }
  })
  _pqsUpdateSourceSelInfo()
}
function _pqsUpdateSourceSelInfo() {
  var info = document.getElementById('pqs-src-sel-info')
  if (!info) return
  var n = _pqsSelectedSimCodes.length
  if (!n) { info.textContent = '선택 없음'; return }
  var tot = 0
  _pqsSelectedSimCodes.forEach(function(c) { tot += Number((_pqsSrcSessions[c] || {}).detailCount || 0) })
  info.textContent = '선택: ' + n + '건 (' + _pqsSelectedSimCodes.join(', ') + ') · 조합 합계 ' + tot + '개'
}
async function pqsCreateFromSelected() {
  if (!_pqsSelectedSimCodes.length) { toast('세션을 1건 이상 선택하세요', 'err'); return }
  // ★ 로딩 표시: 버튼 비활성화 + 스피너
  const createBtn = document.getElementById('pqs-src-create-btn')
  const origBtnHtml = createBtn ? createBtn.innerHTML : ''
  if (createBtn) {
    createBtn.disabled = true
    createBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 생성 중...'
    createBtn.style.opacity = '0.7'
    createBtn.style.cursor = 'not-allowed'
  }
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/from-sim-session', {
      method : 'POST',
      headers: {'Content-Type':'application/json'},
      body   : JSON.stringify({ simCodes: _pqsSelectedSimCodes.slice() }),
    })
    const data = await res.json()
    if (!data.success) { toast('생성 실패: ' + data.message, 'err'); if (data.used) pqsLoadSourceSessions(); return }
    toast('[' + data.pqsCode + '] 생산수량 시뮬레이션 생성 완료!' + (_pqsSelectedSimCodes.length > 1 ? ' (세션 ' + _pqsSelectedSimCodes.length + '건 병합)' : ''), 'ok')
    pqsCloseSourceModal()
    await pqsLoadSims()
    pqsOpenEdit(data.pqsCode)
  } catch(e) {
    toast('시뮬레이션 생성 중 오류가 발생했습니다.', 'err')
  } finally {
    // 버튼 복원
    if (createBtn) {
      createBtn.disabled = false
      createBtn.innerHTML = origBtnHtml || '<i class="fas fa-plus-circle"></i> 생산수량 시뮬레이션 생성'
      createBtn.style.opacity = ''
      createBtn.style.cursor = ''
    }
  }
}

// ── 재조합 모달 (같은 시뮬레이션 안에서 오더 이동/교환) ─────────────
var _pqsRcbData = null
function _pqsRcbSide(label, s) {
  var c = function(n) { return n > 0 ? '#f87171' : '#34d399' }
  return '<div style="flex:1;min-width:230px;padding:6px 8px;border-radius:6px;background:#ffffff08;">' +
    '<div style="font-size:10px;color:var(--text-faint);margin-bottom:2px;">' + label + ' <b style="color:var(--text);">' + _escHtml(s.comboKey) + '</b></div>' +
    '<div style="font-size:11px;">지폭 ' + Number(s.jumboBefore).toLocaleString() + ' → <b>' + Number(s.jumboAfter).toLocaleString() + 'mm</b></div>' +
    '<div style="font-size:11px;">부족 ' + s.shortCntBefore + '건/' + Number(s.shortSumBefore).toFixed(2) + 'R → <b style="color:' + c(s.shortCntAfter) + ';">' +
    s.shortCntAfter + '건/' + Number(s.shortSumAfter).toFixed(2) + 'R</b></div>' +
    '<div style="font-size:10px;color:var(--text-faint);">잉여율 ' + Number(s.surplusRateAfter).toFixed(2) + '%</div></div>'
}
function _pqsRcbCandHtml(itIdx, cIdx, cd) {
  var typeLbl = cd.type === 'swap' ? '교환' : '이동'
  var typeCol = cd.type === 'swap' ? '#a78bfa' : '#38bdf8'
  var swapTxt = cd.swapOrder
    ? '<div style="font-size:11px;color:var(--text-muted);margin:4px 0;">맞교환 오더: <b style="color:var(--text);">' + _escHtml(cd.swapOrder.sapOrderNo || '') + '-' + _escHtml(cd.swapOrder.sapItemNo || '') +
      '</b> · ' + _escHtml(cd.swapOrder.customerName || '') + ' · ' + Number(cd.swapOrder.paperWidth || 0).toLocaleString() + 'mm · ' + Number(cd.swapOrder.orderQtyR || 0).toFixed(2) + 'R</div>'
    : ''
  var warn = cd.overSurplus ? '<span style="font-size:10px;padding:1px 6px;border-radius:8px;background:#3b1d1d;color:#f87171;border:1px solid #f8717155;">잉여율 상한 초과</span>' : ''
  var a = cd.thisAfter || {}
  return '<div style="padding:10px 12px;border-radius:8px;border:1.5px solid var(--border);margin-top:6px;">' +
    '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
    '<span style="font-size:11px;font-weight:800;padding:1px 8px;border-radius:8px;border:1px solid ' + typeCol + '66;color:' + typeCol + ';">' + typeLbl + '</span>' +
    '<b style="color:#fbbf24;">→ ' + _escHtml(cd.targetComboKey) + '</b>' + warn +
    '<span style="font-size:11px;color:var(--text-faint);">전체 부족 ' + cd.shortCntBefore + '건/' + Number(cd.totalShortBefore).toFixed(2) + 'R → <b style="color:' +
    (cd.shortCntAfter > 0 ? '#f87171' : '#34d399') + ';">' + cd.shortCntAfter + '건/' + Number(cd.totalShortAfter).toFixed(2) + 'R</b></span>' +
    '<div style="flex:1;"></div>' +
    '<button onclick="pqsExecRecombine(' + itIdx + ',' + cIdx + ')" style="padding:5px 12px;font-size:11px;font-weight:700;border-radius:6px;border:none;background:#fbbf24;color:#000;cursor:pointer;">' +
    '<i class="fas fa-random"></i> ' + typeLbl + ' 실행</button></div>' +
    swapTxt +
    '<div style="font-size:11px;margin:4px 0;color:var(--text-muted);">이 오더 이동 후: 예상 <b>' + Number(a.expectedQty || 0).toFixed(2) + 'R</b> / 과부족 <b style="color:' +
    ((a.shortageQty || 0) < -0.001 ? '#f87171' : '#34d399') + ';">' + (a.shortageQty > 0 ? '+' : '') + Number(a.shortageQty || 0).toFixed(2) + 'R</b></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;">' + _pqsRcbSide('원 조합', cd.source) + _pqsRcbSide('대상 조합', cd.target) + '</div></div>'
}
async function pqsOpenRecombine() {
  const modal = document.getElementById('pqs-recombine-modal')
  if (modal) modal.style.display='flex'
  _pqsRcbData = null
  const candDiv = document.getElementById('pqs-recombine-candidates')
  const infoEl  = document.getElementById('pqs-recombine-info')
  if (candDiv) candDiv.innerHTML='<div class="empty-state" style="padding:40px;">조회 중...</div>'
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/recombine-candidates', { method: 'POST', headers: {'Content-Type':'application/json'}, body: '{}' })
    const data = await res.json()
    if (!data.success) { if(candDiv) candDiv.innerHTML='<div class="empty-state">조회 실패: '+_escHtml(data.message||'')+'</div>'; return }
    _pqsRcbData = data
    const items = data.items || []
    if (infoEl) infoEl.textContent = '부족 오더 ' + items.length + '건'
    if (!items.length) {
      if (candDiv) candDiv.innerHTML='<div class="empty-state" style="padding:40px;"><i class="fas fa-check-circle" style="color:#34d399;"></i> 부족 오더가 없습니다.</div>'
      return
    }
    var html = items.map(function(it, i) {
      var head = '<div style="padding:10px 12px;border-radius:8px;background:#1a1405;border:1px solid #f59e0b44;">' +
        '<div style="display:flex;gap:12px;flex-wrap:wrap;font-size:12px;align-items:center;">' +
        '<b style="color:#fbbf24;">' + _escHtml(it.sapOrderNo || '') + '-' + _escHtml(it.sapItemNo || '') + '</b>' +
        '<span style="color:var(--text-faint);">' + _escHtml(it.comboKey || '') + '</span>' +
        '<span>' + _escHtml(it.customerName || '') + '</span>' +
        '<span>지폭 <b>' + Number(it.paperWidth || 0).toLocaleString() + 'mm</b>' + (it.pokCount > 1 ? ' ×' + it.pokCount + '폭' : '') + '</span>' +
        '<span>오더 <b>' + Number(it.orderQtyR || 0).toFixed(2) + 'R</b></span>' +
        '<span>예상 <b style="color:#38bdf8;">' + Number(it.expectedQty || 0).toFixed(2) + 'R</b></span>' +
        '<span style="color:#f87171;font-weight:700;">부족 ' + Math.abs(it.shortageQty || 0).toFixed(2) + 'R</span></div>'
      if (it.candidates && it.candidates.length) {
        head += it.candidates.map(function(cd, j) { return _pqsRcbCandHtml(i, j, cd) }).join('')
      } else {
        head += '<div style="margin-top:8px;padding:8px 10px;border-radius:6px;background:#2a1111;border:1px solid #f8717144;font-size:11px;color:#fca5a5;">' +
          '<b>재조합 후보 없음</b> — 같은 호기·평량·조합유형의 다른 조합으로 옮겨도 부족이 줄지 않거나 기계 제약을 만족하지 못합니다. 아래 \'추가 필요 오더\'를 SAP에서 작성하세요.' +
          ((it.rejected && it.rejected.length) ? '<div style="margin-top:4px;color:var(--text-faint);">제약으로 제외된 사유: ' + it.rejected.map(_escHtml).join(' / ') + '</div>' : '') +
          '</div>'
      }
      return head + '</div>'
    }).join('')
    if (data.additional && data.additional.items && data.additional.items.length) {
      html += '<div style="border-radius:8px;overflow:hidden;border:1px solid #f8717144;">' + _pqsAdditionalHtml(data.additional) + '</div>'
    }
    if (candDiv) candDiv.innerHTML = html
  } catch(e) { if(candDiv) candDiv.innerHTML='<div class="empty-state">오류: '+_escHtml(e.message)+'</div>' }
}
function pqsCloseRecombine() {
  const modal = document.getElementById('pqs-recombine-modal')
  if (modal) modal.style.display='none'
  _pqsRcbData = null
}
async function pqsExecRecombine(itIdx, cIdx) {
  const it = _pqsRcbData && _pqsRcbData.items && _pqsRcbData.items[itIdx]
  const cd = it && it.candidates && it.candidates[cIdx]
  if (!it || !cd) { toast('후보 데이터 없음', 'err'); return }
  const msg = (cd.type === 'swap' ? '교환' : '이동') + ': ' + (it.sapOrderNo || '') + '-' + (it.sapItemNo || '') +
    ' [' + it.comboKey + ' → ' + cd.targetComboKey + ']' +
    (cd.swapOrder ? '\n맞교환 오더: ' + (cd.swapOrder.sapOrderNo || '') + '-' + (cd.swapOrder.sapItemNo || '') : '') +
    '\n\n실행하시겠습니까? (대상 조합의 미터수×롤수로 다시 계산됩니다)'
  if (!confirm(msg)) return
  try {
    const res = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/recombine', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ type: cd.type, detailId: it.detailId, targetComboId: cd.targetComboId, swapDetailId: cd.swapDetailId })
    })
    const data = await res.json()
    if (!data.success) { toast('재조합 실패: ' + data.message, 'err'); return }
    _pqsCurrentData = { ...(_pqsCurrentData || {}), header: data.header, combos: data.combos, details: data.details }
    pqsPopulateEditPanel(_pqsCurrentData)
    toast(data.message || '재조합 완료', 'ok')
    await pqsRefreshEditPanel()
    await pqsOpenRecombine()
  } catch(e) { toast('오류: ' + e.message, 'err') }
}

// ── 지폭조합 조회로 이동 ──────────────────────────────────
function pqsGoToSimHistory( e) {
  e.preventDefault()
  const t = e.target
  const code = (t && t.dataset && t.dataset.simCode) || ''
  pqsClosePanelAndRefresh()
  goPage('sim-history')
  setTimeout(() => {
    const inp = document.getElementById('sh-filter-code')
    if (inp && code) { inp.value = code; (window).applySimHistoryFilter?.() }
  }, 300)
}

function pqsResetView() {
  _pqsComboTypeFilter = ''
  _pqsCurrentCode = ''
  _pqsCurrentData = null
  const allRadio = document.querySelector('input[name="pqs-combo-type-radio"][value=""]')
  if (allRadio) allRadio.checked = true
  pqsOnComboTypeRadio('')
}

// ── HD형 디테일 HTML ──────────────────────────────────────
function pqsBuildDetailHtml(data, editable) {
  const h      = data.header
  const combos = data.combos  || []
  const ds     = data.details || []

  const comboBlocks = combos.map((c) => {
    const cDets = ds.filter((d) => d.comboId === c.id)
    const rows = cDets.map((d, i) => {
      const hasH = d.paperHeight > 0
      const eq = hasH ? Number(d.expectedQty||0) : null
      const lq = hasH ? Number(d.shortageQty||0) : null
      const lColor = lq===null ? '#9ca3af' : lq<-0.001?'#f87171':lq>0.001?'#34d399':'#93c5fd'
      return `<tr>
        <td class="center">${i+1}</td>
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
    return `<div style="margin-bottom:12px;border:1px solid #7c3aed55;border-radius:8px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#1a0a3e,#0d1a30);padding:7px 12px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <b style="color:#a78bfa;">${c.comboKey}</b>
        <span style="font-size:11px;color:var(--text-faint);">미터수: <b style="color:#38bdf8;">${(c.meterVal||0).toLocaleString()}m</b></span>
        <span style="font-size:11px;color:var(--text-faint);">롤수: <b style="color:#38bdf8;">${c.rollCount||1}롤</b></span>
        ${c.shortageCount>0?'<span style="padding:1px 6px;border-radius:8px;font-size:10px;background:#3b0f0f;color:#f87171;border:1px solid #ef444455;">부족 '+c.shortageCount+'건</span>':''}
      </div>
      <div style="overflow-x:auto;">
        <table class="data-table" style="font-size:11px;">
          <thead><tr>
            <th class="center">#</th><th>오더번호</th>
            <th class="num">지폭</th><th class="num" style="color:#f59e0b;">지장</th>
            <th class="num">오더수량</th><th class="center">폭수</th>
            <th class="num" style="color:#38bdf8;">예상수량</th><th class="num">부족수량</th><th class="center">판정</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>`
  }).join('')

  return `<div style="padding:8px 0 6px;">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
      <b style="color:#10b981;">${h.pqsCode}</b>
      ${_pqsComboTypeBadge(h.comboType)} ${_pqsStatusBadge(h.status)}
      ${h.shortageCount>0?'<span style="padding:2px 6px;border-radius:8px;font-size:10px;background:#3b0f0f;color:#f87171;border:1px solid #ef444455;">부족 '+h.shortageCount+'건</span>':''}
    </div>
    <div style="font-size:11px;color:var(--text-faint);margin-bottom:10px;">
      참조: <b style="color:#a78bfa;">${(h.simCodes||[]).length>1 ? h.simCodes.join(', ') : (h.simCode||'')}</b> | 조합 <b>${h.comboCount||0}개</b> | 오더 <b>${h.orderCount||0}건</b>
    </div>
    ${comboBlocks}
    <div style="margin-top:8px;text-align:right;">
      <button onclick="pqsOpenEdit('${h.pqsCode}')" style="padding:6px 14px;font-size:11px;font-weight:700;border-radius:6px;border:1.5px solid #10b981;background:#052e1c;color:#10b981;cursor:pointer;">
        <i class="fas fa-edit"></i> 편집 패널 열기
      </button>
    </div>
  </div>`
}

function _setTxt(id, txt) {
  const el = document.getElementById(id)
  if (el) el.textContent = txt
}

// ══════════════════════════════════════════════════════════════
// AI 도우미 — 생산수량 최적화
// ══════════════════════════════════════════════════════════════

var _pqsAiResults    = null   // 마지막 최적화 결과
var _pqsAiMode       = 'no_shortage'  // 'no_shortage' | 'min_loss'
var _pqsAiSurplusW   = 1.0
var _pqsAiShortageW  = 2.0

// ── AI 도우미 모달 열기 ────────────────────────────────────
function pqsOpenAiModal() {
  const modal = document.getElementById('pqs-ai-modal')
  if (!modal) return
  modal.style.display = 'flex'
  // 상태 초기화
  const resultDiv = document.getElementById('pqs-ai-result')
  const llmDiv    = document.getElementById('pqs-ai-llm')
  const applyBtn  = document.getElementById('pqs-ai-apply-btn')
  if (resultDiv) resultDiv.innerHTML = ''
  if (llmDiv)    llmDiv.innerHTML    = ''
  if (applyBtn)  applyBtn.style.display = 'none'
  _pqsAiResults = null
  // 모드 라디오 초기화
  const modeR = document.querySelector('input[name="pqs-ai-mode-radio"][value="' + _pqsAiMode + '"]')
  if (modeR) modeR.checked = true
  _pqsAiUpdateWeightVisibility()
}
function pqsCloseAiModal() {
  const modal = document.getElementById('pqs-ai-modal')
  if (modal) modal.style.display = 'none'
}
function _pqsAiUpdateWeightVisibility() {
  const weightRow = document.getElementById('pqs-ai-weight-row')
  if (weightRow) weightRow.style.display = _pqsAiMode === 'min_loss' ? 'flex' : 'none'
  const rateRow = document.getElementById('pqs-ai-rate-row')
  if (rateRow) rateRow.style.display = _pqsAiMode === 'max_surplus_rate' ? 'flex' : 'none'
}
function pqsAiSetRate(v) {
  const inp = document.getElementById('pqs-ai-max-rate')
  if (inp) inp.value = v
}
function _pqsAiModeLabel(mode) {
  if (mode === 'no_shortage') return '부족=0 우선'
  if (mode === 'max_surplus_rate') return '잉여율 상한'
  return 'Loss 최소화'
}
function pqsAiOnModeChange(val) {
  _pqsAiMode = val
  _pqsAiUpdateWeightVisibility()
}

// ── AI 최적화 실행 ─────────────────────────────────────────
async function pqsRunAiOptimize() {
  if (!_pqsCurrentCode) { toast('PQS를 먼저 선택하세요', 'err'); return }

  const runBtn    = document.getElementById('pqs-ai-run-btn')
  const resultDiv = document.getElementById('pqs-ai-result')
  const llmDiv    = document.getElementById('pqs-ai-llm')
  const applyBtn  = document.getElementById('pqs-ai-apply-btn')

  // 가중치 읽기
  const swInp = document.getElementById('pqs-ai-surplus-w')
  const shInp = document.getElementById('pqs-ai-shortage-w')
  if (swInp) _pqsAiSurplusW  = Number(swInp.value) || 1.0
  if (shInp) _pqsAiShortageW = Number(shInp.value) || 2.0
  const rateInp = document.getElementById('pqs-ai-max-rate')
  let maxRate = rateInp ? Number(rateInp.value) : 0.5
  if (!isFinite(maxRate) || maxRate < 0 || maxRate > 100) { toast('허용 잉여율은 0~100(%) 범위로 입력하세요', 'err'); return }

  if (runBtn) { runBtn.disabled = true; runBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 탐색 중...' }
  if (resultDiv) resultDiv.innerHTML = '<div style="padding:20px;text-align:center;color:#a78bfa;"><i class="fas fa-spinner fa-spin" style="font-size:24px;"></i><div style="margin-top:12px;font-size:13px;">완전탐색 + LLM 분석 중...</div><div style="font-size:11px;color:var(--text-faint);margin-top:6px;">미터수 × 롤수 1~7 × 폭수 조합을 탐색하고 있습니다</div></div>'
  if (llmDiv)    llmDiv.innerHTML    = ''
  if (applyBtn)  applyBtn.style.display = 'none'
  _pqsAiResults = null

  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/ai-optimize', {
      method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body   : JSON.stringify({
        mode           : _pqsAiMode,
        surplusWeight  : _pqsAiSurplusW,
        shortageWeight : _pqsAiShortageW,
        maxSurplusRate : maxRate,
      })
    })
    const data = await res.json()
    if (!data.success) {
      if (resultDiv) resultDiv.innerHTML = '<div style="padding:20px;color:#f87171;"><i class="fas fa-exclamation-circle"></i> 오류: ' + data.message + '</div>'
      return
    }
    _pqsAiResults = data

    // 결과 렌더링
    if (resultDiv) resultDiv.innerHTML = _pqsAiBuildResultHtml(data)

    // LLM 설명
    if (llmDiv) {
      if (data.llmExplanation) {
        llmDiv.innerHTML = '<div style="margin-top:14px;padding:14px;border-radius:8px;background:#0a1a0a;border:1px solid #34d39933;">' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">' +
          '<i class="fas fa-brain" style="color:#34d399;font-size:14px;"></i>' +
          '<span style="font-size:12px;font-weight:700;color:#34d399;">AI 분석</span>' +
          '</div>' +
          '<p style="font-size:12px;line-height:1.7;color:#d1fae5;white-space:pre-wrap;">' + _escHtml(data.llmExplanation) + '</p>' +
          '</div>'
      } else {
        llmDiv.innerHTML = ''
      }
    }

    // 적용 버튼 표시
    const okCount = (data.results || []).filter(function(r) { return r.status === 'ok' }).length
    if (applyBtn && okCount > 0) {
      applyBtn.style.display = 'inline-flex'
    }

    // 탐색 통계 토스트
    const s = data.searchStats || {}
    toast('AI 탐색 완료: ' + okCount + '개 조합 최적화', 'ok')

  } catch(e) {
    if (resultDiv) resultDiv.innerHTML = '<div style="padding:20px;color:#f87171;"><i class="fas fa-exclamation-circle"></i> 통신 오류: ' + e.message + '</div>'
  } finally {
    if (runBtn) { runBtn.disabled = false; runBtn.innerHTML = '<i class="fas fa-magic"></i> 최적화 실행' }
  }
}

function _escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
}

function _pqsAiBuildResultHtml(data) {
  const results = data.results || []
  if (!results.length) return '<div style="padding:20px;color:#9ca3af;text-align:center;">결과 없음</div>'

  const modeLabel = _pqsAiModeLabel(data.mode)
  const searchInfo = data.searchStats
    ? '<div style="font-size:11px;color:var(--text-faint);margin-bottom:10px;"><i class="fas fa-search" style="margin-right:4px;"></i>탐색 모드: <b style="color:#a78bfa;">' + modeLabel + '</b></div>'
    : ''

  return searchInfo + results.map(function(r) {
    if (r.status === 'skip' || r.status === 'no_result') {
      return '<div style="margin-bottom:10px;padding:12px;border-radius:8px;border:1px solid #6b728055;background:#0d1117;">' +
        '<span style="font-weight:700;color:#a78bfa;">' + (r.comboKey || '') + '</span> ' +
        '<span style="font-size:11px;color:#9ca3af;margin-left:8px;">' + (r.reason || '탐색 불가') + '</span>' +
        '</div>'
    }

    // ok 결과
    const hasShortage = r.shortageSum > 0.001
    const hasSurplus  = r.surplusSum  > 0.001
    const statusColor = hasShortage ? '#f87171' : (hasSurplus ? '#34d399' : '#93c5fd')
    const statusLabel = hasShortage ? '부족 있음' : (hasSurplus ? '잉여만 있음' : '완전 일치')

    // 폭수 조합 표시
    const pokDesc = r.orderSummary
      ? r.orderSummary.map(function(o) {
          return o.paperWidth + 'mm×<b style="color:' + (o.pokCount > 1 ? '#a78bfa' : '#9ca3af') + ';">' + o.pokCount + '폭</b>'
        }).join('&nbsp;&nbsp;')
      : '-'

    // 범위 힌트
    const rangeHint = (r.minLen && r.maxLen)
      ? '<span style="font-size:10px;padding:1px 6px;border-radius:4px;background:#0a2e1a;color:#34d399;border:1px solid #34d39944;">' +
        '<i class="fas fa-ruler-horizontal" style="font-size:9px;margin-right:2px;"></i>' +
        r.minLen.toLocaleString() + '~' + r.maxLen.toLocaleString() + 'm</span>'
      : ''

    const noHtWarn = r.noHeightCount
      ? '<span style="font-size:10px;padding:1px 6px;border-radius:4px;background:#292100;color:#fbbf24;border:1px solid #d9770655;"><i class="fas fa-exclamation-triangle" style="font-size:9px;margin-right:2px;"></i>지장없음 ' + r.noHeightCount + '건 제외</span>'
      : ''

    return '<div style="margin-bottom:14px;border-radius:10px;border:2px solid ' + statusColor + '44;overflow:hidden;">' +
      // 헤더
      '<div style="background:linear-gradient(135deg,#1a0a3e,#0d1a30);padding:10px 14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
      '<span style="font-weight:800;font-size:14px;color:#a78bfa;">' + (r.comboKey || '') + '</span>' +
      '<span style="font-size:11px;color:var(--text-faint);">호기: <b style="color:var(--text);">' + (r.machineNo || '-') + '</b></span>' +
      '<span style="font-size:11px;color:var(--text-faint);">평량: <b style="color:var(--text);">' + (r.basisWeight || 0) + 'g/m²</b></span>' +
      rangeHint + noHtWarn +
      '<span style="margin-left:auto;font-size:11px;padding:2px 8px;border-radius:8px;background:' + statusColor + '22;color:' + statusColor + ';border:1px solid ' + statusColor + '55;">' + statusLabel + '</span>' +
      '</div>' +
      // 최적값
      '<div style="background:#0d1a30;padding:12px 14px;display:flex;align-items:flex-start;gap:20px;flex-wrap:wrap;">' +
      '<div style="display:flex;flex-direction:column;gap:6px;">' +
      '<div style="font-size:11px;color:var(--text-faint);">최적 생산 변수</div>' +
      '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">' +
      '<span style="font-size:13px;font-weight:800;color:#38bdf8;"><i class="fas fa-ruler-vertical" style="font-size:10px;margin-right:3px;"></i>' + (r.bestMeterVal || 0).toLocaleString() + 'm</span>' +
      '<span style="font-size:13px;font-weight:800;color:#38bdf8;"><i class="fas fa-layer-group" style="font-size:10px;margin-right:3px;"></i>' + (r.bestRollCount || 1) + '롤</span>' +
      '</div>' +
      '<div style="font-size:11px;margin-top:4px;color:var(--text-faint);">폭수 조합: <span>' + pokDesc + '</span></div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:4px;min-width:160px;">' +
      '<div style="font-size:11px;color:var(--text-faint);">예측 결과</div>' +
      '<div style="font-size:11px;"><span style="color:#f87171;">부족: </span><b style="color:' + (hasShortage?'#f87171':'#9ca3af') + ';">' + (r.shortageSum || 0).toFixed(2) + ' R</b>' +
      (r.shortageCount ? '<span style="color:#f87171;font-size:10px;margin-left:4px;">' + r.shortageCount + '건</span>' : '') + '</div>' +
      '<div style="font-size:11px;"><span style="color:#34d399;">잉여: </span><b style="color:' + (hasSurplus?'#34d399':'#9ca3af') + ';">' + (r.surplusSum || 0).toFixed(2) + ' R</b>' +
      '<span style="color:#fbbf24;font-size:10px;margin-left:4px;">잉여율 ' + (r.surplusRate != null ? r.surplusRate : 0) + '%' +
      (r.maxSurplusRate != null ? ' / 상한 ' + r.maxSurplusRate + '%' : '') + '</span></div>' +
      '</div>' +
      '</div>' +
      ((r.warnings && r.warnings.length)
        ? '<div style="background:#2a1405;padding:8px 14px;border-top:1px solid #f59e0b33;font-size:11px;color:#fbbf24;">' +
          r.warnings.map(function(w) { return '<div><i class="fas fa-exclamation-triangle" style="margin-right:4px;font-size:10px;"></i>' + _escHtml(w) + '</div>' }).join('') +
          '</div>'
        : '') +
      _pqsAdditionalHtml(r.additional) +
      // 오더 상세 (접힘)
      '<details style="background:#060e1a;padding:0;color:#f1f5f9;">' +
      '<summary style="padding:8px 14px;font-size:12px;color:#cbd5e1;cursor:pointer;list-style:none;">' +
      '<i class="fas fa-chevron-right" style="margin-right:4px;font-size:9px;"></i>오더 상세 (' + (r.orderCount || 0) + '건)</summary>' +
      '<div style="padding:0 14px 10px;overflow-x:auto;">' +
      '<table style="font-size:11px;border-collapse:collapse;min-width:400px;width:100%;color:#f1f5f9;">' +
      '<thead><tr style="color:#cbd5e1;border-bottom:1px solid #ffffff33;">' +
      '<th style="padding:4px 6px;text-align:left;">#</th>' +
      '<th style="padding:4px 6px;text-align:left;">오더번호</th>' +
      '<th style="padding:4px 6px;text-align:right;">지폭</th>' +
      '<th style="padding:4px 6px;text-align:right;">지장</th>' +
      '<th style="padding:4px 6px;text-align:right;">오더수량</th>' +
      '<th style="padding:4px 6px;text-align:center;">폭수</th>' +
      '<th style="padding:4px 6px;text-align:right;">예상수량</th>' +
      '<th style="padding:4px 6px;text-align:right;">과부족</th>' +
      '</tr></thead>' +
      '<tbody>' +
      (r.orderSummary || []).map(function(o) {
        return '<tr style="border-bottom:1px solid #ffffff11;">' +
          '<td style="padding:3px 6px;color:#cbd5e1;">' + o.seq + '</td>' +
          '<td style="padding:3px 6px;">' + (o.sapOrderNo || '') + '</td>' +
          '<td style="padding:3px 6px;text-align:right;">' + (o.paperWidth || 0).toLocaleString() + 'mm</td>' +
          '<td style="padding:3px 6px;text-align:right;color:#fbbf24;">' + (o.paperHeight ? o.paperHeight.toLocaleString() + 'mm' : '-') + '</td>' +
          '<td style="padding:3px 6px;text-align:right;">' + (o.orderQtyR || 0).toFixed(2) + 'R</td>' +
          '<td style="padding:3px 6px;text-align:center;color:' + (o.pokCount > 1 ? '#a78bfa' : '#9ca3af') + ';font-weight:700;">' + (o.pokCount || 1) + '폭</td>' +
          '<td style="padding:3px 6px;text-align:right;">' + (o.expectedQty != null ? Number(o.expectedQty).toFixed(2) + 'R' : '-') + '</td>' +
          '<td style="padding:3px 6px;text-align:right;font-weight:700;color:' + (o.diffQty < -0.001 ? '#f87171' : (o.diffQty > 0.001 ? '#34d399' : '#9ca3af')) + ';">' + (o.diffQty != null ? (o.diffQty > 0 ? '+' : '') + Number(o.diffQty).toFixed(2) + 'R' : '-') + '</td>' +
          '</tr>'
      }).join('') +
      '</tbody></table></div></details>' +
      '</div>'
  }).join('')
}

// ── 추가 필요 오더 (표시 전용 · 계산 미반영) ───────────────
// 어두운 패널 위에 렌더링되므로 라이트/다크 테마와 무관하게 모든 글자색을 직접 지정한다
// (테마 변수 사용 시 라이트 테마에서 어두운 배경 + 어두운 글자가 되어 가독성 저하)
function _pqsAdditionalHtml(add) {
  if (!add || !add.items || !add.items.length) return ''
  const C_TXT = '#f1f5f9', C_SUB = '#cbd5e1', C_HEAD = '#94a3b8', C_CODE = '#fcd34d', C_RED = '#fca5a5'
  const th = 'padding:6px 8px;font-weight:700;color:' + C_SUB + ';background:#2a1a1a;white-space:nowrap;text-align:'
  const td = 'padding:5px 8px;color:' + C_TXT + ';'
  const bd = 'border-bottom:1px solid #ffffff22;'
  const groupRows = (add.groups || []).map(function(g, i) {
    const bg = i % 2 ? 'background:#ffffff08;' : ''
    return '<tr style="' + bd + bg + '">' +
      '<td style="' + td + 'font-weight:700;color:' + C_CODE + ';white-space:nowrap;">' + _escHtml(g.matCode || '(자재코드 미확인)') + '</td>' +
      '<td style="' + td + 'color:' + C_SUB + ';">' + _escHtml(g.description || '') + '</td>' +
      '<td style="' + td + 'text-align:right;white-space:nowrap;">' + (g.basisWeight || 0) + 'g</td>' +
      '<td style="' + td + 'text-align:right;white-space:nowrap;">' + (g.paperWidth || 0).toLocaleString() + 'mm</td>' +
      '<td style="' + td + 'text-align:right;white-space:nowrap;">' + (g.paperLength ? g.paperLength.toLocaleString() + 'mm' : '-') + '</td>' +
      '<td style="' + td + 'text-align:right;font-weight:800;color:' + C_RED + ';white-space:nowrap;">' + Number(g.needQtyR).toFixed(2) + 'R</td>' +
      '<td style="' + td + 'text-align:right;font-weight:800;color:' + C_RED + ';white-space:nowrap;">' + g.needQtyCeil.toLocaleString() + 'R</td>' +
      '</tr>'
  }).join('')
  const itemRows = add.items.map(function(it, i) {
    const bg = i % 2 ? 'background:#ffffff08;' : ''
    return '<tr style="' + bd + bg + '">' +
      '<td style="' + td + 'color:' + C_SUB + ';white-space:nowrap;">' + _escHtml(it.comboKey || '') + '</td>' +
      '<td style="' + td + 'white-space:nowrap;">' + _escHtml(it.sapOrderNo || '') + (it.sapItemNo ? '-' + _escHtml(it.sapItemNo) : '') + '</td>' +
      '<td style="' + td + 'color:' + C_CODE + ';white-space:nowrap;">' + _escHtml(it.matCode || '') + '</td>' +
      '<td style="' + td + 'text-align:right;white-space:nowrap;">' + (it.orderQtyR || 0).toFixed(2) + 'R</td>' +
      '<td style="' + td + 'text-align:right;white-space:nowrap;">' + (it.expectedQty || 0).toFixed(2) + 'R</td>' +
      '<td style="' + td + 'text-align:right;font-weight:700;color:' + C_RED + ';white-space:nowrap;">' + Number(it.needQtyR).toFixed(2) + 'R</td>' +
      '</tr>'
  }).join('')
  return '<div style="background:#1c1213;padding:12px 16px;border-top:1px solid #f8717166;color:' + C_TXT + ';">' +
    '<div style="font-size:14px;font-weight:700;color:' + C_RED + ';margin-bottom:6px;"><i class="fas fa-plus-circle" style="margin-right:6px;"></i>' +
    '추가 필요 오더 <span style="font-weight:500;color:' + C_SUB + ';font-size:12px;">(합계 ' + Number(add.totalNeedR).toFixed(2) + 'R · 참고용, 계산에 반영되지 않음)</span></div>' +
    '<div style="font-size:12px;color:' + C_SUB + ';margin-bottom:10px;line-height:1.5;">SAP에서 아래 자재로 판매오더를 추가 작성한 뒤 \'판매오더 불러오기\'로 가져오세요. 실제 오더가 불러와지기 전까지는 시뮬레이션에 포함되지 않습니다.</div>' +
    '<div style="overflow-x:auto;"><table style="font-size:12px;border-collapse:collapse;min-width:560px;width:100%;margin-bottom:10px;">' +
    '<thead><tr style="' + bd + '">' +
    '<th style="' + th + 'left;">자재코드</th><th style="' + th + 'left;">자재내역</th><th style="' + th + 'right;">평량</th>' +
    '<th style="' + th + 'right;">지폭</th><th style="' + th + 'right;">길이(지장)</th><th style="' + th + 'right;">필요수량</th><th style="' + th + 'right;">필요수량(올림)</th>' +
    '</tr></thead><tbody>' + groupRows + '</tbody></table></div>' +
    '<details><summary style="font-size:12px;color:' + C_SUB + ';cursor:pointer;padding:4px 0;">부족 오더별 내역 (' + add.items.length + '건)</summary>' +
    '<div style="overflow-x:auto;margin-top:6px;"><table style="font-size:12px;border-collapse:collapse;min-width:560px;width:100%;">' +
    '<thead><tr style="' + bd + '">' +
    '<th style="' + th + 'left;">조합</th><th style="' + th + 'left;">부족 오더</th><th style="' + th + 'left;">자재코드</th>' +
    '<th style="' + th + 'right;">오더수량</th><th style="' + th + 'right;">예상수량</th><th style="' + th + 'right;">부족수량</th>' +
    '</tr></thead><tbody>' + itemRows + '</tbody></table></div></details>' +
    '</div>'
}

// 현재 저장된 값 기준 추가 필요 오더 모달 (AI 실행 없이 조회)
async function pqsOpenAdditional() {
  if (!_pqsCurrentCode) { toast('PQS 코드 없음', 'err'); return }
  const modal = document.getElementById('pqs-additional-modal')
  const body  = document.getElementById('pqs-additional-body')
  if (modal) modal.style.display = 'flex'
  if (body) body.innerHTML = '<div class="empty-state" style="padding:40px;">조회 중...</div>'
  try {
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/additional-orders')
    const data = await res.json()
    if (!data.success) { if (body) body.innerHTML = '<div class="empty-state">조회 실패: ' + _escHtml(data.message || '') + '</div>'; return }
    const add = data.additional
    if (!add || !add.items || !add.items.length) {
      if (body) body.innerHTML = '<div class="empty-state" style="padding:40px;"><i class="fas fa-check-circle" style="color:#34d399;"></i> 현재 미터수/롤수 기준으로 부족한 오더가 없습니다.</div>'
      return
    }
    if (body) body.innerHTML = _pqsAdditionalHtml(add) +
      (data.excludedNoHeight ? '<div style="padding:8px 14px;font-size:11px;color:#fbbf24;">지장 정보가 없는 ' + data.excludedNoHeight + '건은 산출에서 제외되었습니다.</div>' : '')
  } catch (e) { if (body) body.innerHTML = '<div class="empty-state">오류: ' + _escHtml(e.message) + '</div>' }
}
function pqsCloseAdditional() {
  const modal = document.getElementById('pqs-additional-modal')
  if (modal) modal.style.display = 'none'
}

// ── AI 최적화 결과 일괄 적용 ──────────────────────────────
async function pqsApplyAiResult() {
  if (!_pqsAiResults) { toast('먼저 최적화를 실행하세요', 'err'); return }
  if (!_pqsCurrentCode) { toast('PQS 코드 없음', 'err'); return }

  const okItems = (_pqsAiResults.results || []).filter(function(r) { return r.status === 'ok' })
  if (!okItems.length) { toast('적용할 결과 없음', 'err'); return }

  if (!confirm('[' + _pqsCurrentCode + '] ' + okItems.length + '개 조합에 AI 최적화 결과를 적용하시겠습니까?\n(미터수, 롤수, 폭수가 변경됩니다)')) return

  const applyBtn = document.getElementById('pqs-ai-apply-btn')
  if (applyBtn) { applyBtn.disabled = true; applyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 적용 중...' }

  try {
    const payload = okItems.map(function(r) {
      return { comboId: r.comboId, meterVal: r.bestMeterVal, rollCount: r.bestRollCount, pokCombo: r.bestPokCombo }
    })
    const res  = await fetch(API + '/klean-aps-api/pqs/sims/' + _pqsCurrentCode + '/ai-apply', {
      method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body   : JSON.stringify({ results: payload })
    })
    const data = await res.json()
    if (!data.success) { toast('적용 실패: ' + data.message, 'err'); return }

    _pqsCurrentData = { ...(_pqsCurrentData || {}), header: data.header, combos: data.combos, details: data.details }
    pqsPopulateEditPanel(_pqsCurrentData)
    pqsCloseAiModal()
    toast('AI 최적화 결과 적용 완료! ✨', 'ok', 4000)

  } catch(e) {
    toast('적용 오류: ' + e.message, 'err')
  } finally {
    if (applyBtn) { applyBtn.disabled = false; applyBtn.innerHTML = '<i class="fas fa-check"></i> 적용하기' }
  }
}

// ── 조합별 AI 도우미 버튼 (pqsRenderComboBlocks에서 호출용) ─
function pqsOpenAiModalForCombo(comboId) {
  // comboId를 body에 저장해두고 모달 열기 (단일 조합 최적화용)
  _pqsAiTargetComboId = comboId
  pqsOpenAiModal()
  const targetInfo = document.getElementById('pqs-ai-target-info')
  if (targetInfo) {
    const combo = (_pqsCurrentData?.combos || []).find(function(c) { return c.id === comboId })
    targetInfo.textContent = combo ? '대상: ' + combo.comboKey + ' (단일 조합)' : '대상: 조합#' + comboId
    targetInfo.style.display = 'block'
  }
}
var _pqsAiTargetComboId = null
