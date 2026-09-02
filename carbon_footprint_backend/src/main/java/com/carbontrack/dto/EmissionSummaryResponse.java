package com.carbontrack.dto;

import java.math.BigDecimal;
import java.util.List;

public class EmissionSummaryResponse {

    private BigDecimal totalEmission;
    private BigDecimal monthEmission;
    private long totalActivities;
    private List<CategoryEmissionSummary> byCategory;

    public EmissionSummaryResponse(
            BigDecimal totalEmission,
            BigDecimal monthEmission,
            long totalActivities,
            List<CategoryEmissionSummary> byCategory) {

        this.totalEmission = totalEmission;
        this.monthEmission = monthEmission;
        this.totalActivities = totalActivities;
        this.byCategory = byCategory;
    }

    public BigDecimal getTotalEmission() {
        return totalEmission;
    }

    public BigDecimal getMonthEmission() {
        return monthEmission;
    }

    public long getTotalActivities() {
        return totalActivities;
    }

    public List<CategoryEmissionSummary> getByCategory() {
        return byCategory;
    }


    // =========================================================
    // CATEGORY EMISSION SUMMARY
    // =========================================================

    public static class CategoryEmissionSummary {

        private String categoryName;
        private BigDecimal totalEmission;

        public CategoryEmissionSummary(
                String categoryName,
                BigDecimal totalEmission) {

            this.categoryName = categoryName;
            this.totalEmission = totalEmission;
        }

        public String getCategoryName() {
            return categoryName;
        }

        public BigDecimal getTotalEmission() {
            return totalEmission;
        }
    }
}