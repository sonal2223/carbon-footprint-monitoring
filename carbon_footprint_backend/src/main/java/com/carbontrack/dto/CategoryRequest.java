package com.carbontrack.dto;

import com.carbontrack.entity.MasterDataStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class
CategoryRequest {
    private String categoryCode;
    @NotBlank(message = "Category name is required")
    private String categoryName;
    @NotBlank(message = "Description is required")
    private String description;
    private String icon;
    private String colorCode;
    private String imageUrl;
    private Integer displayOrder;
    private MasterDataStatus status = MasterDataStatus.ACTIVE;
    private String remarks;
}

