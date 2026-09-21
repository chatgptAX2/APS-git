package com.company.module.kleanaps.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 거래처 마스터 Entity (SAP BZPTN 연동)
 * - VD: 공급사 / CT: 거래처
 * - PK: (PTNRKY, PTNRTY, OWNRKY) — SAP 원본 복합키 그대로 사용
 * - 데이터는 RFC를 통해 당겨 받아 동기화 (직접 생성/수정 없음)
 */
@Entity
@Table(
    name = "aps_bzptn",
    indexes = {
        @Index(name = "IDX_BZPTN_NAME01", columnList = "NAME01"),
        @Index(name = "IDX_BZPTN_PTNRTY", columnList = "PTNRTY"),
        @Index(name = "IDX_BZPTN_OWNRKY", columnList = "OWNRKY"),
        @Index(name = "IDX_BZPTN_DELMAK", columnList = "DELMAK"),
        @Index(name = "IDX_BZPTN_NATNKY", columnList = "NATNKY"),
        @Index(name = "IDX_BZPTN_SYNCED", columnList = "SYNCED_AT")
    }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApsBzptn {

    // ── 복합 PK ─────────────────────────────────────────────────────────────
    @EmbeddedId
    private ApsBzptnId id;

    // ── 기본 정보 ─────────────────────────────────────────────────────────────
    /** 삭제여부 */
    @Column(name = "DELMAK", nullable = false, length = 2)
    private String delmak;

    /** 거래처명 */
    @Column(name = "NAME01", nullable = false, length = 180)
    private String name01;

    /** 대표자명 */
    @Column(name = "NAME02", nullable = false, length = 180)
    private String name02;

    /** 대표자명(2) */
    @Column(name = "NAME03", nullable = false, length = 180)
    private String name03;

    // ── 주소 ─────────────────────────────────────────────────────────────────
    @Column(name = "ADDR01", nullable = false, length = 200)
    private String addr01;

    @Column(name = "ADDR02", nullable = false, length = 200)
    private String addr02;

    @Column(name = "ADDR03", nullable = false, length = 200)
    private String addr03;

    @Column(name = "ADDR04", nullable = false, length = 200)
    private String addr04;

    @Column(name = "ADDR05", nullable = false, length = 200)
    private String addr05;

    /** City */
    @Column(name = "CITY01", nullable = false, length = 300)
    private String city01;

    /** Region (State/Province/County) */
    @Column(name = "REGN01", nullable = false, length = 12)
    private String regn01;

    /** 우편번호 */
    @Column(name = "POSTCD", nullable = false, length = 30)
    private String postcd;

    /** Country key */
    @Column(name = "NATNKY", nullable = false, length = 3)
    private String natnky;

    // ── 연락처 ───────────────────────────────────────────────────────────────
    /** 전화번호 */
    @Column(name = "TELN01", nullable = false, length = 50)
    private String teln01;

    /** 휴대폰번호 */
    @Column(name = "TELN02", nullable = false, length = 50)
    private String teln02;

    /** 전화번호3 */
    @Column(name = "TELN03", nullable = false, length = 50)
    private String teln03;

    /** 팩스번호 */
    @Column(name = "FAXTL1", nullable = false, length = 20)
    private String faxtl1;

    /** 팩스번호2 */
    @Column(name = "FAXTL2", nullable = false, length = 20)
    private String faxtl2;

    // ── 세금/사업자 ───────────────────────────────────────────────────────────
    @Column(name = "TAXCD1", nullable = false, length = 20)
    private String taxcd1;

    @Column(name = "TAXCD2", nullable = false, length = 20)
    private String taxcd2;

    /** 사업자등록번호 */
    @Column(name = "VATREG", nullable = false, length = 30)
    private String vatreg;

    // ── PO Box ───────────────────────────────────────────────────────────────
    @Column(name = "POBOX1", nullable = false, length = 10)
    private String pobox1;

    @Column(name = "POBPC1", nullable = false, length = 10)
    private String pobpc1;

    // ── 이메일 ───────────────────────────────────────────────────────────────
    @Column(name = "EMAIL1", nullable = false, length = 120)
    private String email1;

    @Column(name = "EMAIL2", nullable = false, length = 120)
    private String email2;

    // ── 거래처 담당자 ─────────────────────────────────────────────────────────
    /** 거래처 담당자명 */
    @Column(name = "CTTN01", nullable = false, length = 120)
    private String cttn01;

    /** 거래처 담당자 휴대폰1 */
    @Column(name = "CTTT01", nullable = false, length = 20)
    private String cttt01;

    /** 거래처 담당자 휴대폰2 */
    @Column(name = "CTTT02", nullable = false, length = 20)
    private String cttt02;

    /** 거래처 담당자 이메일 */
    @Column(name = "CTTM01", nullable = false, length = 60)
    private String cttm01;

    // ── 영업 담당자 ───────────────────────────────────────────────────────────
    /** 영업 담당자 이메일 */
    @Column(name = "SALN01", nullable = false, length = 120)
    private String saln01;

    /** 영업 담당자명 */
    @Column(name = "SALT01", nullable = false, length = 20)
    private String salt01;

    /** 영업 담당자 휴대폰1 */
    @Column(name = "SALT02", nullable = false, length = 20)
    private String salt02;

    /** 영업 담당자 휴대폰2 */
    @Column(name = "SALM01", nullable = false, length = 60)
    private String salm01;

    // ── 기타 식별 ─────────────────────────────────────────────────────────────
    /** External partner key */
    @Column(name = "EXPTNK", nullable = false, length = 20)
    private String exptnk;

    /** WMS 고객코드 */
    @Column(name = "CUSTMR", nullable = false, length = 10)
    private String custmr;

    // ── 그룹/플래그 (PTNG) ───────────────────────────────────────────────────
    /** 거래처 메모 */
    @Column(name = "PTNG01", nullable = false, length = 20)
    private String ptng01;

    /** B2C여부 */
    @Column(name = "PTNG02", nullable = false, length = 20)
    private String ptng02;

    /** 운임계산여부 */
    @Column(name = "PTNG03", nullable = false, length = 20)
    private String ptng03;

    /** 운송사 */
    @Column(name = "PTNG04", nullable = false, length = 20)
    private String ptng04;

    /** ERP 매출처 */
    @Column(name = "PTNG05", nullable = false, length = 20)
    private String ptng05;

    // ── 거래처 분류 (PTNL) ───────────────────────────────────────────────────
    /** 공급처구분(원부자재/상품) */
    @Column(name = "PTNL01", nullable = false, length = 90)
    private String ptnl01;

    /** ERP창고코드(직영) */
    @Column(name = "PTNL02", nullable = false, length = 90)
    private String ptnl02;

    /** 업태 */
    @Column(name = "PTNL03", nullable = false, length = 90)
    private String ptnl03;

    /** 업종 */
    @Column(name = "PTNL04", nullable = false, length = 90)
    private String ptnl04;

    /** ERP유통구조 */
    @Column(name = "PTNL05", nullable = false, length = 90)
    private String ptnl05;

    // ── 무게 보정 ─────────────────────────────────────────────────────────────
    /** Weight of period (+/-) */
    @Column(name = "WTOPPM", nullable = false, precision = 3, scale = 1)
    private BigDecimal wtoppm;

    /** Weight of period (×) */
    @Column(name = "WTOPMU", nullable = false, precision = 3, scale = 1)
    private BigDecimal wtopmu;

    /** Weight of period (/) */
    @Column(name = "WTOPDV", nullable = false, precision = 3, scale = 1)
    private BigDecimal wtopdv;

    // ── 제어 플래그 ───────────────────────────────────────────────────────────
    /** 발주불가능여부 */
    @Column(name = "PROCHA", nullable = false, length = 1)
    private String procha;

    // ── SAP 감사 컬럼 (원본 보존) ────────────────────────────────────────────
    /** 생성일자 (YYYYMMDD) */
    @Column(name = "CREDAT", nullable = false, length = 8)
    private String credat;

    /** 생성시간 (HHmmss) */
    @Column(name = "CRETIM", nullable = false, length = 6)
    private String cretim;

    /** 생성자 */
    @Column(name = "CREUSR", nullable = false, length = 20)
    private String creusr;

    /** 수정일자 (YYYYMMDD) */
    @Column(name = "LMODAT", nullable = false, length = 8)
    private String lmodat;

    /** 수정시간 (HHmmss) */
    @Column(name = "LMOTIM", nullable = false, length = 6)
    private String lmotim;

    /** 수정자 */
    @Column(name = "LMOUSR", nullable = false, length = 20)
    private String lmousr;

    // ── 시스템 지시자 ─────────────────────────────────────────────────────────
    /** Business logic indicator */
    @Column(name = "INDBZL", nullable = false, length = 1)
    private String indbzl;

    /** Archive indicator */
    @Column(name = "INDARC", nullable = false, length = 1)
    private String indarc;

    /** Update check counter */
    @Column(name = "UPDCHK", nullable = false)
    private Integer updchk;

    // ── 사업장 ───────────────────────────────────────────────────────────────
    /** 사업장ID */
    @Column(name = "DEPTID", nullable = false, length = 20)
    private String deptid;

    /** 사업장명 */
    @Column(name = "DNAME", nullable = false, length = 180)
    private String dname;

    /** 영업자ID */
    @Column(name = "USRID1", nullable = false, length = 20)
    private String usrid1;

    // ── LOT ──────────────────────────────────────────────────────────────────
    /** LOT번호 생성 코드(상품) */
    @Column(name = "LOTCD", nullable = false, length = 2)
    private String lotcd;

    /** LOT번호 생성 코드(원부자재) */
    @Column(name = "LOTCD2", nullable = false, length = 2)
    private String lotcd2;

    // ── APS 관리 컬럼 ────────────────────────────────────────────────────────
    /** RFC 마지막 동기화일시 */
    @Column(name = "SYNCED_AT")
    private LocalDateTime syncedAt;

    @Column(name = "CREATED_AT", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "UPDATED_AT", nullable = false)
    private LocalDateTime updatedAt;

    // ── 생명주기 콜백 ────────────────────────────────────────────────────────
    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        // null 방어
        if (this.delmak == null) this.delmak = "";
        if (this.wtoppm == null) this.wtoppm = BigDecimal.ZERO;
        if (this.wtopmu == null) this.wtopmu = BigDecimal.ZERO;
        if (this.wtopdv == null) this.wtopdv = BigDecimal.ZERO;
        if (this.updchk == null) this.updchk = 0;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // ── 빌더 ────────────────────────────────────────────────────────────────
    @Builder
    public ApsBzptn(
            ApsBzptnId id,
            String delmak, String name01, String name02, String name03,
            String addr01, String addr02, String addr03, String addr04, String addr05,
            String city01, String regn01, String postcd, String natnky,
            String teln01, String teln02, String teln03, String faxtl1, String faxtl2,
            String taxcd1, String taxcd2, String vatreg,
            String pobox1, String pobpc1,
            String email1, String email2,
            String cttn01, String cttt01, String cttt02, String cttm01,
            String saln01, String salt01, String salt02, String salm01,
            String exptnk, String custmr,
            String ptng01, String ptng02, String ptng03, String ptng04, String ptng05,
            String ptnl01, String ptnl02, String ptnl03, String ptnl04, String ptnl05,
            BigDecimal wtoppm, BigDecimal wtopmu, BigDecimal wtopdv,
            String procha,
            String credat, String cretim, String creusr,
            String lmodat, String lmotim, String lmousr,
            String indbzl, String indarc, Integer updchk,
            String deptid, String dname, String usrid1,
            String lotcd, String lotcd2
    ) {
        this.id      = id;
        this.delmak  = nvl(delmak);
        this.name01  = nvl(name01);
        this.name02  = nvl(name02);
        this.name03  = nvl(name03);
        this.addr01  = nvl(addr01);
        this.addr02  = nvl(addr02);
        this.addr03  = nvl(addr03);
        this.addr04  = nvl(addr04);
        this.addr05  = nvl(addr05);
        this.city01  = nvl(city01);
        this.regn01  = nvl(regn01);
        this.postcd  = nvl(postcd);
        this.natnky  = nvl(natnky);
        this.teln01  = nvl(teln01);
        this.teln02  = nvl(teln02);
        this.teln03  = nvl(teln03);
        this.faxtl1  = nvl(faxtl1);
        this.faxtl2  = nvl(faxtl2);
        this.taxcd1  = nvl(taxcd1);
        this.taxcd2  = nvl(taxcd2);
        this.vatreg  = nvl(vatreg);
        this.pobox1  = nvl(pobox1);
        this.pobpc1  = nvl(pobpc1);
        this.email1  = nvl(email1);
        this.email2  = nvl(email2);
        this.cttn01  = nvl(cttn01);
        this.cttt01  = nvl(cttt01);
        this.cttt02  = nvl(cttt02);
        this.cttm01  = nvl(cttm01);
        this.saln01  = nvl(saln01);
        this.salt01  = nvl(salt01);
        this.salt02  = nvl(salt02);
        this.salm01  = nvl(salm01);
        this.exptnk  = nvl(exptnk);
        this.custmr  = nvl(custmr);
        this.ptng01  = nvl(ptng01);
        this.ptng02  = nvl(ptng02);
        this.ptng03  = nvl(ptng03);
        this.ptng04  = nvl(ptng04);
        this.ptng05  = nvl(ptng05);
        this.ptnl01  = nvl(ptnl01);
        this.ptnl02  = nvl(ptnl02);
        this.ptnl03  = nvl(ptnl03);
        this.ptnl04  = nvl(ptnl04);
        this.ptnl05  = nvl(ptnl05);
        this.wtoppm  = wtoppm  != null ? wtoppm  : BigDecimal.ZERO;
        this.wtopmu  = wtopmu  != null ? wtopmu  : BigDecimal.ZERO;
        this.wtopdv  = wtopdv  != null ? wtopdv  : BigDecimal.ZERO;
        this.procha  = nvl(procha);
        this.credat  = nvl(credat);
        this.cretim  = nvl(cretim);
        this.creusr  = nvl(creusr);
        this.lmodat  = nvl(lmodat);
        this.lmotim  = nvl(lmotim);
        this.lmousr  = nvl(lmousr);
        this.indbzl  = nvl(indbzl);
        this.indarc  = nvl(indarc);
        this.updchk  = updchk != null ? updchk : 0;
        this.deptid  = nvl(deptid);
        this.dname   = nvl(dname);
        this.usrid1  = nvl(usrid1);
        this.lotcd   = nvl(lotcd);
        this.lotcd2  = nvl(lotcd2);
    }

    /** null → 빈 문자열 */
    private static String nvl(String s) { return s != null ? s.trim() : ""; }

    // ── 도메인 메서드 ────────────────────────────────────────────────────────

    /** RFC 동기화 시 전체 필드 업데이트 */
    public void syncFromRfc(
            String delmak, String name01, String name02, String name03,
            String addr01, String addr02, String addr03, String addr04, String addr05,
            String city01, String regn01, String postcd, String natnky,
            String teln01, String teln02, String teln03, String faxtl1, String faxtl2,
            String taxcd1, String taxcd2, String vatreg,
            String pobox1, String pobpc1,
            String email1, String email2,
            String cttn01, String cttt01, String cttt02, String cttm01,
            String saln01, String salt01, String salt02, String salm01,
            String exptnk, String custmr,
            String ptng01, String ptng02, String ptng03, String ptng04, String ptng05,
            String ptnl01, String ptnl02, String ptnl03, String ptnl04, String ptnl05,
            BigDecimal wtoppm, BigDecimal wtopmu, BigDecimal wtopdv,
            String procha,
            String credat, String cretim, String creusr,
            String lmodat, String lmotim, String lmousr,
            String indbzl, String indarc, Integer updchk,
            String deptid, String dname, String usrid1,
            String lotcd, String lotcd2
    ) {
        this.delmak  = nvl(delmak);
        this.name01  = nvl(name01);
        this.name02  = nvl(name02);
        this.name03  = nvl(name03);
        this.addr01  = nvl(addr01);
        this.addr02  = nvl(addr02);
        this.addr03  = nvl(addr03);
        this.addr04  = nvl(addr04);
        this.addr05  = nvl(addr05);
        this.city01  = nvl(city01);
        this.regn01  = nvl(regn01);
        this.postcd  = nvl(postcd);
        this.natnky  = nvl(natnky);
        this.teln01  = nvl(teln01);
        this.teln02  = nvl(teln02);
        this.teln03  = nvl(teln03);
        this.faxtl1  = nvl(faxtl1);
        this.faxtl2  = nvl(faxtl2);
        this.taxcd1  = nvl(taxcd1);
        this.taxcd2  = nvl(taxcd2);
        this.vatreg  = nvl(vatreg);
        this.pobox1  = nvl(pobox1);
        this.pobpc1  = nvl(pobpc1);
        this.email1  = nvl(email1);
        this.email2  = nvl(email2);
        this.cttn01  = nvl(cttn01);
        this.cttt01  = nvl(cttt01);
        this.cttt02  = nvl(cttt02);
        this.cttm01  = nvl(cttm01);
        this.saln01  = nvl(saln01);
        this.salt01  = nvl(salt01);
        this.salt02  = nvl(salt02);
        this.salm01  = nvl(salm01);
        this.exptnk  = nvl(exptnk);
        this.custmr  = nvl(custmr);
        this.ptng01  = nvl(ptng01);
        this.ptng02  = nvl(ptng02);
        this.ptng03  = nvl(ptng03);
        this.ptng04  = nvl(ptng04);
        this.ptng05  = nvl(ptng05);
        this.ptnl01  = nvl(ptnl01);
        this.ptnl02  = nvl(ptnl02);
        this.ptnl03  = nvl(ptnl03);
        this.ptnl04  = nvl(ptnl04);
        this.ptnl05  = nvl(ptnl05);
        this.wtoppm  = wtoppm  != null ? wtoppm  : BigDecimal.ZERO;
        this.wtopmu  = wtopmu  != null ? wtopmu  : BigDecimal.ZERO;
        this.wtopdv  = wtopdv  != null ? wtopdv  : BigDecimal.ZERO;
        this.procha  = nvl(procha);
        this.credat  = nvl(credat);
        this.cretim  = nvl(cretim);
        this.creusr  = nvl(creusr);
        this.lmodat  = nvl(lmodat);
        this.lmotim  = nvl(lmotim);
        this.lmousr  = nvl(lmousr);
        this.indbzl  = nvl(indbzl);
        this.indarc  = nvl(indarc);
        this.updchk  = updchk != null ? updchk : 0;
        this.deptid  = nvl(deptid);
        this.dname   = nvl(dname);
        this.usrid1  = nvl(usrid1);
        this.lotcd   = nvl(lotcd);
        this.lotcd2  = nvl(lotcd2);
        this.syncedAt = LocalDateTime.now();
    }

    /** 동기화 시각만 갱신 */
    public void markSynced() {
        this.syncedAt = LocalDateTime.now();
    }

    /** 삭제 여부 확인 */
    public boolean isDeleted() {
        return "X".equalsIgnoreCase(this.delmak) || "Y".equalsIgnoreCase(this.delmak);
    }

    /** 공급사(VD) 여부 */
    public boolean isVendor() {
        return "VD".equalsIgnoreCase(this.id.getPtnrty());
    }

    /** 거래처(CT) 여부 */
    public boolean isCustomer() {
        return "CT".equalsIgnoreCase(this.id.getPtnrty());
    }
}
