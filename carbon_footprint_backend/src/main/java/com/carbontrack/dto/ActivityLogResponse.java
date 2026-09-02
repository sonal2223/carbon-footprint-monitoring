package com.carbontrack.dto;

import com.carbontrack.entity.ActivityLog;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class ActivityLogResponse {

    private Long activityLogId;
    private Long userId;

    private Long categoryId;
    private String categoryName;

    private Long activityTypeId;
    private String activityName;

    private BigDecimal quantity;
    private String unit;

    private BigDecimal emissionFactor;
    private BigDecimal totalEmission;

    private LocalDate activityDate;
    private String notes;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;


    public static ActivityLogResponse from(ActivityLog activityLog) {

        Long userId = null;

        if (activityLog.getUser() != null) {
            userId = activityLog.getUser().getId();
        }

        Long categoryId = null;
        String categoryName = null;

        if (activityLog.getCategory() != null) {
            categoryId = activityLog.getCategory().getCategoryId();
            categoryName = activityLog.getCategory().getCategoryName();
        }

        Long activityTypeId = null;
        String activityName = null;

        if (activityLog.getActivityType() != null) {
            activityTypeId = activityLog.getActivityType().getActivityTypeId();
            activityName = activityLog.getActivityType().getActivityName();
        }

        return new ActivityLogResponse(
                activityLog.getActivityLogId(),
                userId,
                categoryId,
                categoryName,
                activityTypeId,
                activityName,
                activityLog.getQuantity(),
                activityLog.getUnit(),
                activityLog.getEmissionFactor(),
                activityLog.getTotalEmission(),
                activityLog.getActivityDate(),
                activityLog.getNotes(),
                activityLog.getCreatedAt(),
                activityLog.getUpdatedAt()
        );
    }
}