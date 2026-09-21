package com.company.module.kleanaps.repository;

import com.company.module.kleanaps.entity.ApsBzptn;
import com.company.module.kleanaps.entity.ApsBzptnId;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/**
 * 거래처 마스터 Repository
 * - 복합키 (PTNRKY, PTNRTY, OWNRKY) 사용
 * - 조회 전용 + RFC 동기화 upsert 용도
 */
public interface ApsBzptnRepository extends JpaRepository<ApsBzptn, ApsBzptnId> {

    // ── 단건 조회 ─────────────────────────────────────────────────────────────

    /** 거래처코드 + 구분 + 화주로 단건 조회 */
    Optional<ApsBzptn> findByIdPtnrkyAndIdPtnrtyAndIdOwnrky(
            String ptnrky, String ptnrty, String ownrky);

    // ── 목록 조회 ─────────────────────────────────────────────────────────────

    /** 거래처구분(VD/CT)으로 전체 조회 */
    List<ApsBzptn> findByIdPtnrtyOrderByName01Asc(String ptnrty);

    /** 화주로 전체 조회 */
    List<ApsBzptn> findByIdOwnrkyOrderByName01Asc(String ownrky);

    /** 거래처구분 + 화주 조합 조회 */
    List<ApsBzptn> findByIdPtnrtyAndIdOwnrkyOrderByName01Asc(String ptnrty, String ownrky);

    /** 삭제 제외 목록 (DELMAK = '') */
    List<ApsBzptn> findByDelmakOrderByName01Asc(String delmak);

    // ── 검색 ─────────────────────────────────────────────────────────────────

    /**
     * 통합 검색: 거래처코드/거래처명/사업자등록번호/담당자명 중 keyword 포함
     * 삭제된 건 제외 (DELMAK = '')
     */
    @Query("""
            SELECT b FROM ApsBzptn b
            WHERE b.delmak = ''
              AND (:ptnrty IS NULL OR b.id.ptnrty = :ptnrty)
              AND (:ownrky IS NULL OR b.id.ownrky = :ownrky)
              AND (
                    :keyword IS NULL OR :keyword = ''
                    OR b.id.ptnrky LIKE %:keyword%
                    OR b.name01    LIKE %:keyword%
                    OR b.vatreg    LIKE %:keyword%
                    OR b.cttn01    LIKE %:keyword%
              )
            ORDER BY b.name01 ASC
            """)
    Page<ApsBzptn> searchActive(
            @Param("ptnrty")  String ptnrty,
            @Param("ownrky")  String ownrky,
            @Param("keyword") String keyword,
            Pageable pageable);

    /**
     * 거래처명으로 LIKE 검색 (삭제 제외)
     */
    @Query("""
            SELECT b FROM ApsBzptn b
            WHERE b.delmak = ''
              AND b.name01 LIKE %:name%
            ORDER BY b.name01 ASC
            """)
    List<ApsBzptn> findActiveByNameContaining(@Param("name") String name);

    /**
     * 거래처코드로 LIKE 검색 (삭제 제외, 전체 구분 포함)
     */
    @Query("""
            SELECT b FROM ApsBzptn b
            WHERE b.delmak = ''
              AND b.id.ptnrky LIKE %:ptnrky%
            ORDER BY b.id.ptnrky ASC
            """)
    List<ApsBzptn> findActiveByPtnrkyContaining(@Param("ptnrky") String ptnrky);

    // ── 집계 ─────────────────────────────────────────────────────────────────

    /** 거래처구분별 활성 건수 */
    long countByIdPtnrtyAndDelmak(String ptnrty, String delmak);

    /** 화주별 활성 건수 */
    long countByIdOwnrkyAndDelmak(String ownrky, String delmak);
}
