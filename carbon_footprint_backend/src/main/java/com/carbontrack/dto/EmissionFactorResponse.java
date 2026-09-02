package com.carbontrack.dto;

import com.carbontrack.entity.EmissionFactor;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter @AllArgsConstructor
public class EmissionFactorResponse {
    private Long emissionFactorId;
    private Long categoryId;
    private Long activityTypeId;
    private String activityName;
    private BigDecimal emissionFactor;
    private String unit;
    private String sourceName;
    private String sourceVersion;
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
    private String status;
    private String remarks;
    private String createdBy;
    private LocalDateTime createdAt;
    private String updatedBy;
    private LocalDateTime updatedAt;

    public static EmissionFactorResponse from(EmissionFactor f) {
        return new EmissionFactorResponse(f.getEmissionFactorId(),
                f.getActivityType().getCategory().getCategoryId(),
                f.getActivityType().getActivityTypeId(),
                f.getActivityType().getActivityName(), f.getEmissionFactor(), f.getUnit(),
                f.getSourceName(), f.getSourceVersion(), f.getEffectiveFrom(), f.getEffectiveTo(),
                f.getStatus().name(), f.getRemarks(), f.getCreatedBy(), f.getCreatedAt(),
                f.getUpdatedBy(), f.getUpdatedAt());
    }
}
