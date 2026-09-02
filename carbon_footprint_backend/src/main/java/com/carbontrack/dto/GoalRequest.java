package com.carbontrack.dto;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
public record GoalRequest(@NotNull @Positive java.math.BigDecimal targetEmission, @NotNull Integer month, @NotNull Integer year) {}
