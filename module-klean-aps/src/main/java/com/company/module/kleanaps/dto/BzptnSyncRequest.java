package com.company.module.kleanaps.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * RFC 거래처 동기화 요청 DTO
 * SAP RFC(BZPTN)에서 받아온 데이터를 APS로 저장하는 bulk upsert 요청
 */
@Getter
@NoArgsConstructor
public class BzptnSyncRequest {

    /** 동기화할 거래처 목록 (RFC 반환 데이터 그대로) */
    private List<BzptnRow> rows;

    /**
     * RFC 한 건 데이터
     * 필드명은 SAP BZPTN 컬럼명 그대로 사용 (소문자)
     */
    @Getter
    @NoArgsConstructor
    public static class BzptnRow {

        // ── PK ───────────────────────────────────────────────────────────────
        private String ptnrky;   // 거래처코드
        private String ptnrty;   // 거래처구분 (VD/CT)
        private String ownrky;   // 화주

        // ── 기본 정보 ─────────────────────────────────────────────────────────
        private String delmak;
        private String name01;
        private String name02;
        private String name03;

        // ── 주소 ─────────────────────────────────────────────────────────────
        private String addr01;
        private String addr02;
        private String addr03;
        private String addr04;
        private String addr05;
        private String city01;
        private String regn01;
        private String postcd;
        private String natnky;

        // ── 연락처 ───────────────────────────────────────────────────────────
        private String teln01;
        private String teln02;
        private String teln03;
        private String faxtl1;
        private String faxtl2;

        // ── 세금/사업자 ───────────────────────────────────────────────────────
        private String taxcd1;
        private String taxcd2;
        private String vatreg;

        // ── PO Box ───────────────────────────────────────────────────────────
        private String pobox1;
        private String pobpc1;

        // ── 이메일 ───────────────────────────────────────────────────────────
        private String email1;
        private String email2;

        // ── 거래처 담당자 ─────────────────────────────────────────────────────
        private String cttn01;
        private String cttt01;
        private String cttt02;
        private String cttm01;

        // ── 영업 담당자 ───────────────────────────────────────────────────────
        private String saln01;
        private String salt01;
        private String salt02;
        private String salm01;

        // ── 기타 식별 ─────────────────────────────────────────────────────────
        private String exptnk;
        private String custmr;

        // ── 그룹/플래그 (PTNG) ───────────────────────────────────────────────
        private String ptng01;
        private String ptng02;
        private String ptng03;
        private String ptng04;
        private String ptng05;

        // ── 거래처 분류 (PTNL) ───────────────────────────────────────────────
        private String ptnl01;
        private String ptnl02;
        private String ptnl03;
        private String ptnl04;
        private String ptnl05;

        // ── 무게 보정 ─────────────────────────────────────────────────────────
        private BigDecimal wtoppm;
        private BigDecimal wtopmu;
        private BigDecimal wtopdv;

        // ── 제어 플래그 ───────────────────────────────────────────────────────
        private String procha;

        // ── SAP 감사 컬럼 ─────────────────────────────────────────────────────
        private String credat;
        private String cretim;
        private String creusr;
        private String lmodat;
        private String lmotim;
        private String lmousr;

        // ── 시스템 지시자 ─────────────────────────────────────────────────────
        private String  indbzl;
        private String  indarc;
        private Integer updchk;

        // ── 사업장 ───────────────────────────────────────────────────────────
        private String deptid;
        private String dname;
        private String usrid1;

        // ── LOT ──────────────────────────────────────────────────────────────
        private String lotcd;
        private String lotcd2;
    }
}
