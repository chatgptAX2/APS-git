package com.company.module.kleanaps.dto;

import com.company.module.kleanaps.entity.ApsBzptn;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 거래처 마스터 응답 DTO
 * ApsBzptn Entity → API 응답 변환
 */
@Getter
public class BzptnResponse {

    // ── 식별 ─────────────────────────────────────────────────────────────────
    private final String ptnrky;      // 거래처코드
    private final String ptnrty;      // 거래처구분 (VD/CT)
    private final String ownrky;      // 화주
    private final String delmak;      // 삭제여부

    // ── 기본 정보 ─────────────────────────────────────────────────────────────
    private final String name01;      // 거래처명
    private final String name02;      // 대표자명
    private final String name03;      // 대표자명(2)

    // ── 주소 ─────────────────────────────────────────────────────────────────
    private final String addr01;
    private final String addr02;
    private final String addr03;
    private final String addr04;
    private final String addr05;
    private final String city01;
    private final String regn01;
    private final String postcd;
    private final String natnky;

    // ── 연락처 ───────────────────────────────────────────────────────────────
    private final String teln01;
    private final String teln02;
    private final String teln03;
    private final String faxtl1;
    private final String faxtl2;

    // ── 세금/사업자 ───────────────────────────────────────────────────────────
    private final String taxcd1;
    private final String taxcd2;
    private final String vatreg;      // 사업자등록번호

    // ── PO Box ───────────────────────────────────────────────────────────────
    private final String pobox1;
    private final String pobpc1;

    // ── 이메일 ───────────────────────────────────────────────────────────────
    private final String email1;
    private final String email2;

    // ── 거래처 담당자 ─────────────────────────────────────────────────────────
    private final String cttn01;
    private final String cttt01;
    private final String cttt02;
    private final String cttm01;

    // ── 영업 담당자 ───────────────────────────────────────────────────────────
    private final String saln01;
    private final String salt01;
    private final String salt02;
    private final String salm01;

    // ── 기타 식별 ─────────────────────────────────────────────────────────────
    private final String exptnk;
    private final String custmr;

    // ── 그룹/플래그 (PTNG) ───────────────────────────────────────────────────
    private final String ptng01;
    private final String ptng02;
    private final String ptng03;
    private final String ptng04;
    private final String ptng05;

    // ── 거래처 분류 (PTNL) ───────────────────────────────────────────────────
    private final String ptnl01;
    private final String ptnl02;
    private final String ptnl03;
    private final String ptnl04;
    private final String ptnl05;

    // ── 무게 보정 ─────────────────────────────────────────────────────────────
    private final BigDecimal wtoppm;
    private final BigDecimal wtopmu;
    private final BigDecimal wtopdv;

    // ── 제어 플래그 ───────────────────────────────────────────────────────────
    private final String procha;

    // ── SAP 감사 ──────────────────────────────────────────────────────────────
    private final String credat;
    private final String cretim;
    private final String creusr;
    private final String lmodat;
    private final String lmotim;
    private final String lmousr;

    // ── 시스템 지시자 ─────────────────────────────────────────────────────────
    private final String  indbzl;
    private final String  indarc;
    private final Integer updchk;

    // ── 사업장 ───────────────────────────────────────────────────────────────
    private final String deptid;
    private final String dname;
    private final String usrid1;

    // ── LOT ──────────────────────────────────────────────────────────────────
    private final String lotcd;
    private final String lotcd2;

    // ── APS 관리 ─────────────────────────────────────────────────────────────
    private final LocalDateTime syncedAt;
    private final LocalDateTime createdAt;
    private final LocalDateTime updatedAt;

    // ── 편의 필드 (UI용) ─────────────────────────────────────────────────────
    /** 삭제 여부 boolean */
    private final boolean deleted;
    /** 거래처구분 한글 레이블 */
    private final String  ptnrtyLabel;

    // ── 생성자 (Entity → DTO 변환) ────────────────────────────────────────────
    private BzptnResponse(ApsBzptn e) {
        this.ptnrky  = e.getId().getPtnrky();
        this.ptnrty  = e.getId().getPtnrty();
        this.ownrky  = e.getId().getOwnrky();
        this.delmak  = e.getDelmak();
        this.name01  = e.getName01();
        this.name02  = e.getName02();
        this.name03  = e.getName03();
        this.addr01  = e.getAddr01();
        this.addr02  = e.getAddr02();
        this.addr03  = e.getAddr03();
        this.addr04  = e.getAddr04();
        this.addr05  = e.getAddr05();
        this.city01  = e.getCity01();
        this.regn01  = e.getRegn01();
        this.postcd  = e.getPostcd();
        this.natnky  = e.getNatnky();
        this.teln01  = e.getTeln01();
        this.teln02  = e.getTeln02();
        this.teln03  = e.getTeln03();
        this.faxtl1  = e.getFaxtl1();
        this.faxtl2  = e.getFaxtl2();
        this.taxcd1  = e.getTaxcd1();
        this.taxcd2  = e.getTaxcd2();
        this.vatreg  = e.getVatreg();
        this.pobox1  = e.getPobox1();
        this.pobpc1  = e.getPobpc1();
        this.email1  = e.getEmail1();
        this.email2  = e.getEmail2();
        this.cttn01  = e.getCttn01();
        this.cttt01  = e.getCttt01();
        this.cttt02  = e.getCttt02();
        this.cttm01  = e.getCttm01();
        this.saln01  = e.getSaln01();
        this.salt01  = e.getSalt01();
        this.salt02  = e.getSalt02();
        this.salm01  = e.getSalm01();
        this.exptnk  = e.getExptnk();
        this.custmr  = e.getCustmr();
        this.ptng01  = e.getPtng01();
        this.ptng02  = e.getPtng02();
        this.ptng03  = e.getPtng03();
        this.ptng04  = e.getPtng04();
        this.ptng05  = e.getPtng05();
        this.ptnl01  = e.getPtnl01();
        this.ptnl02  = e.getPtnl02();
        this.ptnl03  = e.getPtnl03();
        this.ptnl04  = e.getPtnl04();
        this.ptnl05  = e.getPtnl05();
        this.wtoppm  = e.getWtoppm();
        this.wtopmu  = e.getWtopmu();
        this.wtopdv  = e.getWtopdv();
        this.procha  = e.getProcha();
        this.credat  = e.getCredat();
        this.cretim  = e.getCretim();
        this.creusr  = e.getCreusr();
        this.lmodat  = e.getLmodat();
        this.lmotim  = e.getLmotim();
        this.lmousr  = e.getLmousr();
        this.indbzl  = e.getIndbzl();
        this.indarc  = e.getIndarc();
        this.updchk  = e.getUpdchk();
        this.deptid  = e.getDeptid();
        this.dname   = e.getDname();
        this.usrid1  = e.getUsrid1();
        this.lotcd   = e.getLotcd();
        this.lotcd2  = e.getLotcd2();
        this.syncedAt   = e.getSyncedAt();
        this.createdAt  = e.getCreatedAt();
        this.updatedAt  = e.getUpdatedAt();

        // 편의 필드
        this.deleted     = e.isDeleted();
        this.ptnrtyLabel = "VD".equalsIgnoreCase(this.ptnrty) ? "공급사"
                         : "CT".equalsIgnoreCase(this.ptnrty) ? "거래처"
                         : this.ptnrty;
    }

    /** Entity → DTO 변환 팩토리 */
    public static BzptnResponse from(ApsBzptn entity) {
        return new BzptnResponse(entity);
    }
}
