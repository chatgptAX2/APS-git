package com.company.module.kleanaps.controller;

import com.company.module.kleanaps.dto.BzptnResponse;
import com.company.module.kleanaps.dto.BzptnSyncRequest;
import com.company.module.kleanaps.service.ApsBzptnService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 거래처 마스터 REST API
 *
 * Base: /api/bzptn
 *
 * GET  /api/bzptn              — 목록 조회 (ptnrty, ownrky 파라미터)
 * GET  /api/bzptn/search       — 검색 (페이징)
 * GET  /api/bzptn/active       — 활성 전체 목록
 * GET  /api/bzptn/{ptnrky}/{ptnrty}/{ownrky} — 단건 조회
 * POST /api/bzptn/sync         — RFC 동기화 (bulk upsert)
 * GET  /api/bzptn/stats        — 집계 (VD/CT 건수)
 */
@RestController
@RequestMapping("/api/bzptn")
@RequiredArgsConstructor
public class ApsBzptnController {

    private final ApsBzptnService bzptnService;

    // ────────────────────────────────────────────────────────────────────────
    // 목록 조회
    // ────────────────────────────────────────────────────────────────────────

    /**
     * 목록 조회
     * GET /api/bzptn?ptnrty=VD&ownrky=KN
     *
     * @param ptnrty 거래처구분 (VD/CT, optional)
     * @param ownrky 화주 (optional)
     */
    @GetMapping
    public ResponseEntity<List<BzptnResponse>> list(
            @RequestParam(required = false) String ptnrty,
            @RequestParam(required = false) String ownrky) {
        return ResponseEntity.ok(bzptnService.findList(ptnrty, ownrky));
    }

    /**
     * 활성 전체 목록 (삭제 제외)
     * GET /api/bzptn/active
     */
    @GetMapping("/active")
    public ResponseEntity<List<BzptnResponse>> activeList() {
        return ResponseEntity.ok(bzptnService.findActiveList());
    }

    /**
     * 통합 검색 (페이징)
     * GET /api/bzptn/search?ptnrty=CT&keyword=롯데&page=0&size=20
     *
     * @param ptnrty  거래처구분 필터 (optional)
     * @param ownrky  화주 필터 (optional)
     * @param keyword 검색어 (거래처코드/거래처명/사업자등록번호/담당자명)
     * @param pageable Spring Pageable (page, size, sort)
     */
    @GetMapping("/search")
    public ResponseEntity<Page<BzptnResponse>> search(
            @RequestParam(required = false) String ptnrty,
            @RequestParam(required = false) String ownrky,
            @RequestParam(required = false) String keyword,
            @PageableDefault(size = 50, sort = "name01", direction = Sort.Direction.ASC)
            Pageable pageable) {
        return ResponseEntity.ok(bzptnService.search(ptnrty, ownrky, keyword, pageable));
    }

    /**
     * 거래처명 자동완성 검색
     * GET /api/bzptn/search/name?name=롯데
     */
    @GetMapping("/search/name")
    public ResponseEntity<List<BzptnResponse>> searchByName(
            @RequestParam String name) {
        return ResponseEntity.ok(bzptnService.searchByName(name));
    }

    /**
     * 거래처코드 자동완성 검색
     * GET /api/bzptn/search/code?ptnrky=300
     */
    @GetMapping("/search/code")
    public ResponseEntity<List<BzptnResponse>> searchByCode(
            @RequestParam String ptnrky) {
        return ResponseEntity.ok(bzptnService.searchByCode(ptnrky));
    }

    // ────────────────────────────────────────────────────────────────────────
    // 단건 조회
    // ────────────────────────────────────────────────────────────────────────

    /**
     * 단건 조회
     * GET /api/bzptn/{ptnrky}/{ptnrty}/{ownrky}
     */
    @GetMapping("/{ptnrky}/{ptnrty}/{ownrky}")
    public ResponseEntity<BzptnResponse> getOne(
            @PathVariable String ptnrky,
            @PathVariable String ptnrty,
            @PathVariable String ownrky) {
        return bzptnService.findOne(ptnrky, ptnrty, ownrky)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ────────────────────────────────────────────────────────────────────────
    // RFC 동기화
    // ────────────────────────────────────────────────────────────────────────

    /**
     * RFC 동기화 (bulk upsert)
     * POST /api/bzptn/sync
     * Body: { "rows": [ { ...BZPTN 컬럼... }, ... ] }
     *
     * 응답 예:
     * { "total": 100, "inserted": 20, "updated": 78, "skipped": 2 }
     */
    @PostMapping("/sync")
    public ResponseEntity<Map<String, Object>> sync(
            @RequestBody BzptnSyncRequest request) {
        ApsBzptnService.SyncResult result = bzptnService.syncFromRfc(request);
        return ResponseEntity.ok(Map.of(
                "total",    result.total(),
                "inserted", result.inserted(),
                "updated",  result.updated(),
                "skipped",  result.skipped()
        ));
    }

    // ────────────────────────────────────────────────────────────────────────
    // 집계
    // ────────────────────────────────────────────────────────────────────────

    /**
     * 집계 정보
     * GET /api/bzptn/stats
     *
     * 응답 예:
     * { "activeVendors": 320, "activeCustomers": 155 }
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats() {
        return ResponseEntity.ok(Map.of(
                "activeVendors",   bzptnService.countActiveVendors(),
                "activeCustomers", bzptnService.countActiveCustomers()
        ));
    }
}
