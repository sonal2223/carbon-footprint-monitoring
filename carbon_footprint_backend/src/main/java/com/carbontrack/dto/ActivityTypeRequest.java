package com.carbontrack.dto;

import com.carbontrack.entity.MasterDataStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter @Setter
public class ActivityTypeRequest {
    @NotNull(message = "Category is required")
    private Long categoryId;
    private String activityCode;
    @NotBlank(message = "Activity name is required")
    private String activityName;
    private String description;
    @NotBlank(message = "Unit is required")
    private String unit;
    private BigDecimal minQuantity;
    private BigDecimal maxQuantity;
    private BigDecimal defaultQuantity;
    private Integer displayOrder;
    private String icon;
    private MasterDataStatus status = MasterDataStatus.ACTIVE;
    private String remarks;
}
