package com.carbontrack.dto;

import com.carbontrack.entity.MasterDataStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter @Setter
public class EmissionFactorRequest {
    @NotNull(message = "Activity type is required")
    private Long activityTypeId;
    @NotNull(message = "Emission factor is required")
    private BigDecimal emissionFactor;
    @jakarta.validation.constraints.NotBlank(message = "Unit is required")
    private String unit;
    private String sourceName;
    private String sourceVersion;
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
    private MasterDataStatus status = MasterDataStatus.ACTIVE;
    private String remarks;
}
