package com.company.module.kleanaps.service;

import com.company.module.kleanaps.dto.BzptnResponse;
import com.company.module.kleanaps.dto.BzptnSyncRequest;
import com.company.module.kleanaps.entity.ApsBzptn;
import com.company.module.kleanaps.entity.ApsBzptnId;
import com.company.module.kleanaps.repository.ApsBzptnRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * 거래처 마스터 Service
 * - 조회: 단건 / 목록 / 검색
 * - 동기화: RFC 데이터 bulk upsert (insert or update)
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ApsBzptnService {

    private final ApsBzptnRepository bzptnRepository;

    // ── 조회 ─────────────────────────────────────────────────────────────────

    /**
     * 단건 조회
     *
     * @param ptnrky 거래처코드
     * @param ptnrty 거래처구분 (VD/CT)
     * @param ownrky 화주
     */
    @Transactional(readOnly = true)
    public Optional<BzptnResponse> findOne(String ptnrky, String ptnrty, String ownrky) {
        return bzptnRepository
                .findByIdPtnrkyAndIdPtnrtyAndIdOwnrky(ptnrky, ptnrty, ownrky)
                .map(BzptnResponse::from);
    }

    /**
     * 거래처구분(VD/CT) + 화주로 목록 조회 (삭제 포함)
     *
     * @param ptnrty null 이면 전체 구분 조회
     * @param ownrky null 이면 전체 화주 조회
     */
    @Transactional(readOnly = true)
    public List<BzptnResponse> findList(String ptnrty, String ownrky) {
        List<ApsBzptn> list;

        if (ptnrty != null && ownrky != null) {
            list = bzptnRepository.findByIdPtnrtyAndIdOwnrkyOrderByName01Asc(ptnrty, ownrky);
        } else if (ptnrty != null) {
            list = bzptnRepository.findByIdPtnrtyOrderByName01Asc(ptnrty);
        } else if (ownrky != null) {
            list = bzptnRepository.findByIdOwnrkyOrderByName01Asc(ownrky);
        } else {
            list = bzptnRepository.findAll();
        }

        return list.stream().map(BzptnResponse::from).collect(Collectors.toList());
    }

    /**
     * 활성 거래처 목록 (삭제여부 = '' 만)
     */
    @Transactional(readOnly = true)
    public List<BzptnResponse> findActiveList() {
        return bzptnRepository.findByDelmakOrderByName01Asc("")
                .stream().map(BzptnResponse::from).collect(Collectors.toList());
    }

    /**
     * 통합 검색 (페이징)
     *
     * @param ptnrty  거래처구분 필터 (null = 전체)
     * @param ownrky  화주 필터 (null = 전체)
     * @param keyword 거래처코드/거래처명/사업자등록번호/담당자명 검색어
     * @param pageable 페이징
     */
    @Transactional(readOnly = true)
    public Page<BzptnResponse> search(String ptnrty, String ownrky,
                                      String keyword, Pageable pageable) {
        return bzptnRepository
                .searchActive(ptnrty, ownrky, keyword, pageable)
                .map(BzptnResponse::from);
    }

    /**
     * 거래처명 LIKE 검색 (자동완성 등)
     */
    @Transactional(readOnly = true)
    public List<BzptnResponse> searchByName(String name) {
        return bzptnRepository.findActiveByNameContaining(name)
                .stream().map(BzptnResponse::from).collect(Collectors.toList());
    }

    /**
     * 거래처코드 LIKE 검색
     */
    @Transactional(readOnly = true)
    public List<BzptnResponse> searchByCode(String ptnrky) {
        return bzptnRepository.findActiveByPtnrkyContaining(ptnrky)
                .stream().map(BzptnResponse::from).collect(Collectors.toList());
    }

    // ── 동기화 (RFC Upsert) ───────────────────────────────────────────────────

    /**
     * RFC 데이터 bulk upsert
     * - 존재하면 syncFromRfc() 로 전체 업데이트
     * - 없으면 신규 insert
     *
     * @param request RFC에서 받아온 거래처 목록
     * @return 처리 결과 요약
     */
    @Transactional
    public SyncResult syncFromRfc(BzptnSyncRequest request) {
        if (request.getRows() == null || request.getRows().isEmpty()) {
            log.info("[BZPTN] 동기화 대상 없음");
            return new SyncResult(0, 0, 0);
        }

        int inserted = 0, updated = 0, skipped = 0;

        for (BzptnSyncRequest.BzptnRow row : request.getRows()) {
            // PK 필수값 검증
            if (isBlank(row.getPtnrky()) || isBlank(row.getPtnrty()) || isBlank(row.getOwnrky())) {
                log.warn("[BZPTN] PK 누락 건 스킵: ptnrky={}, ptnrty={}, ownrky={}",
                        row.getPtnrky(), row.getPtnrty(), row.getOwnrky());
                skipped++;
                continue;
            }

            ApsBzptnId id = new ApsBzptnId(
                    trim(row.getPtnrky()),
                    trim(row.getPtnrty()),
                    trim(row.getOwnrky())
            );

            Optional<ApsBzptn> existing = bzptnRepository.findById(id);

            if (existing.isPresent()) {
                // UPDATE: syncFromRfc 호출
                existing.get().syncFromRfc(
                        row.getDelmak(), row.getName01(), row.getName02(), row.getName03(),
                        row.getAddr01(), row.getAddr02(), row.getAddr03(), row.getAddr04(), row.getAddr05(),
                        row.getCity01(), row.getRegn01(), row.getPostcd(), row.getNatnky(),
                        row.getTeln01(), row.getTeln02(), row.getTeln03(), row.getFaxtl1(), row.getFaxtl2(),
                        row.getTaxcd1(), row.getTaxcd2(), row.getVatreg(),
                        row.getPobox1(), row.getPobpc1(),
                        row.getEmail1(), row.getEmail2(),
                        row.getCttn01(), row.getCttt01(), row.getCttt02(), row.getCttm01(),
                        row.getSaln01(), row.getSalt01(), row.getSalt02(), row.getSalm01(),
                        row.getExptnk(), row.getCustmr(),
                        row.getPtng01(), row.getPtng02(), row.getPtng03(), row.getPtng04(), row.getPtng05(),
                        row.getPtnl01(), row.getPtnl02(), row.getPtnl03(), row.getPtnl04(), row.getPtnl05(),
                        row.getWtoppm(), row.getWtopmu(), row.getWtopdv(),
                        row.getProcha(),
                        row.getCredat(), row.getCretim(), row.getCreusr(),
                        row.getLmodat(), row.getLmotim(), row.getLmousr(),
                        row.getIndbzl(), row.getIndarc(), row.getUpdchk(),
                        row.getDeptid(), row.getDname(), row.getUsrid1(),
                        row.getLotcd(), row.getLotcd2()
                );
                updated++;
            } else {
                // INSERT
                ApsBzptn entity = ApsBzptn.builder()
                        .id(id)
                        .delmak(row.getDelmak())
                        .name01(row.getName01())
                        .name02(row.getName02())
                        .name03(row.getName03())
                        .addr01(row.getAddr01()).addr02(row.getAddr02())
                        .addr03(row.getAddr03()).addr04(row.getAddr04()).addr05(row.getAddr05())
                        .city01(row.getCity01()).regn01(row.getRegn01())
                        .postcd(row.getPostcd()).natnky(row.getNatnky())
                        .teln01(row.getTeln01()).teln02(row.getTeln02()).teln03(row.getTeln03())
                        .faxtl1(row.getFaxtl1()).faxtl2(row.getFaxtl2())
                        .taxcd1(row.getTaxcd1()).taxcd2(row.getTaxcd2())
                        .vatreg(row.getVatreg())
                        .pobox1(row.getPobox1()).pobpc1(row.getPobpc1())
                        .email1(row.getEmail1()).email2(row.getEmail2())
                        .cttn01(row.getCttn01()).cttt01(row.getCttt01())
                        .cttt02(row.getCttt02()).cttm01(row.getCttm01())
                        .saln01(row.getSaln01()).salt01(row.getSalt01())
                        .salt02(row.getSalt02()).salm01(row.getSalm01())
                        .exptnk(row.getExptnk()).custmr(row.getCustmr())
                        .ptng01(row.getPtng01()).ptng02(row.getPtng02())
                        .ptng03(row.getPtng03()).ptng04(row.getPtng04()).ptng05(row.getPtng05())
                        .ptnl01(row.getPtnl01()).ptnl02(row.getPtnl02())
                        .ptnl03(row.getPtnl03()).ptnl04(row.getPtnl04()).ptnl05(row.getPtnl05())
                        .wtoppm(row.getWtoppm()).wtopmu(row.getWtopmu()).wtopdv(row.getWtopdv())
                        .procha(row.getProcha())
                        .credat(row.getCredat()).cretim(row.getCretim()).creusr(row.getCreusr())
                        .lmodat(row.getLmodat()).lmotim(row.getLmotim()).lmousr(row.getLmousr())
                        .indbzl(row.getIndbzl()).indarc(row.getIndarc()).updchk(row.getUpdchk())
                        .deptid(row.getDeptid()).dname(row.getDname()).usrid1(row.getUsrid1())
                        .lotcd(row.getLotcd()).lotcd2(row.getLotcd2())
                        .build();

                bzptnRepository.save(entity);
                inserted++;
            }
        }

        log.info("[BZPTN] RFC 동기화 완료 — insert:{}, update:{}, skip:{}", inserted, updated, skipped);
        return new SyncResult(inserted, updated, skipped);
    }

    // ── 집계 ─────────────────────────────────────────────────────────────────

    /** 활성 공급사(VD) 건수 */
    @Transactional(readOnly = true)
    public long countActiveVendors() {
        return bzptnRepository.countByIdPtnrtyAndDelmak("VD", "");
    }

    /** 활성 거래처(CT) 건수 */
    @Transactional(readOnly = true)
    public long countActiveCustomers() {
        return bzptnRepository.countByIdPtnrtyAndDelmak("CT", "");
    }

    // ── 내부 유틸 ────────────────────────────────────────────────────────────

    private boolean isBlank(String s) { return s == null || s.trim().isEmpty(); }
    private String  trim(String s)    { return s == null ? "" : s.trim(); }

    // ── 동기화 결과 VO ────────────────────────────────────────────────────────

    /**
     * RFC 동기화 결과 요약
     */
    public record SyncResult(int inserted, int updated, int skipped) {
        public int total() { return inserted + updated + skipped; }
    }
}
