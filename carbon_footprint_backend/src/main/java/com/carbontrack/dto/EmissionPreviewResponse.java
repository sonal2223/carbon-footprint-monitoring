package com.carbontrack.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

@Getter @AllArgsConstructor
public class EmissionPreviewResponse {
    private BigDecimal quantity;
    private BigDecimal emissionFactor;
    private String unit;
    private BigDecimal totalEmission;
}
