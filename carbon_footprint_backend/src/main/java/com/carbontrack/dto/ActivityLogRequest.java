package com.carbontrack.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter @Setter
public class ActivityLogRequest {
    @NotNull(message = "Category is required")
    private Long categoryId;
    @NotNull(message = "Activity type is required")
    private Long activityTypeId;
    @NotNull(message = "Quantity is required")
    @Positive(message = "Quantity must be greater than zero")
    private BigDecimal quantity;
    private String unit;
    @NotNull(message = "Activity date is required")
    private LocalDate activityDate;
    private String notes;
}
