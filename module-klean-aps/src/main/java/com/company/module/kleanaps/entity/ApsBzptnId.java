package com.company.module.kleanaps.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.io.Serializable;

/**
 * SAP BZPTN 복합 기본키
 * (PTNRKY, PTNRTY, OWNRKY)
 */
@Embeddable
@Getter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class ApsBzptnId implements Serializable {

    @Column(name = "PTNRKY", nullable = false, length = 20)
    private String ptnrky; // 거래처코드

    @Column(name = "PTNRTY", nullable = false, length = 4)
    private String ptnrty; // 거래처구분(VD/CT)

    @Column(name = "OWNRKY", nullable = false, length = 10)
    private String ownrky; // 화주
}
