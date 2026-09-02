package com.carbontrack.dto;

import com.carbontrack.entity.ActivityType;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter @AllArgsConstructor
public class ActivityTypeResponse {
    private Long activityTypeId;
    private Long categoryId;
    private String categoryName;
    private String activityCode;
    private String activityName;
    private String description;
    private String unit;
    private BigDecimal minQuantity;
    private BigDecimal maxQuantity;
    private BigDecimal defaultQuantity;
    private Integer displayOrder;
    private String icon;
    private String status;
    private String remarks;
    private String createdBy;
    private LocalDateTime createdAt;
    private String updatedBy;
    private LocalDateTime updatedAt;

    public static ActivityTypeResponse from(ActivityType a) {
        return new ActivityTypeResponse(a.getActivityTypeId(), a.getCategory().getCategoryId(),
                a.getCategory().getCategoryName(), a.getActivityCode(), a.getActivityName(),
                a.getDescription(), a.getUnit(), a.getMinQuantity(), a.getMaxQuantity(),
                a.getDefaultQuantity(), a.getDisplayOrder(), a.getIcon(), a.getStatus().name(),
                a.getRemarks(), a.getCreatedBy(), a.getCreatedAt(), a.getUpdatedBy(), a.getUpdatedAt());
    }
}
