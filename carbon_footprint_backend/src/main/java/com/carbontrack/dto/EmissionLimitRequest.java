package com.carbontrack.dto;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
public record EmissionLimitRequest(Long categoryId,Long activityTypeId,@NotNull @Positive java.math.BigDecimal monthlyLimit,Boolean active) {}
