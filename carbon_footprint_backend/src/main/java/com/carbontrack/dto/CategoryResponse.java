package com.carbontrack.dto;

import com.carbontrack.entity.Category;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter @AllArgsConstructor
public class CategoryResponse {
    private Long categoryId;
    private String categoryCode;
    private String categoryName;
    private String description;
    private String icon;
    private String colorCode;
    private String imageUrl;
    private Integer displayOrder;
    private String status;
    private String remarks;
    private String createdBy;
    private LocalDateTime createdAt;
    private String updatedBy;
    private LocalDateTime updatedAt;

    public static CategoryResponse from(Category c) {
        return new CategoryResponse(c.getCategoryId(), c.getCategoryCode(), c.getCategoryName(),
                c.getDescription(), c.getIcon(), c.getColorCode(), c.getImageUrl(), c.getDisplayOrder(),
                c.getStatus().name(), c.getRemarks(), c.getCreatedBy(), c.getCreatedAt(),
                c.getUpdatedBy(), c.getUpdatedAt());
    }
}

