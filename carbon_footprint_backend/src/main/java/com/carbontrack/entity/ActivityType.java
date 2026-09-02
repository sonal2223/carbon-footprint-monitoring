package com.carbontrack.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "activity_types", uniqueConstraints = {
        @UniqueConstraint(name = "uk_activity_type_code", columnNames = "activity_code")
})
@Getter
@Setter
@NoArgsConstructor
public class ActivityType {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long activityTypeId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(length = 50)
    private String activityCode;

    @Column(nullable = false, length = 100)
    private String activityName;

    @Column(length = 500)
    private String description;

    @Column(nullable = false, length = 30)
    private String unit;

    @Column(precision = 19, scale = 4)
    private BigDecimal minQuantity = BigDecimal.ZERO;

    @Column(precision = 19, scale = 4)
    private BigDecimal maxQuantity;

    @Column(precision = 19, scale = 4)
    private BigDecimal defaultQuantity;

    private Integer displayOrder;

    @Column(length = 20)
    private String icon;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MasterDataStatus status = MasterDataStatus.ACTIVE;

    @Column(length = 500)
    private String remarks;

    @Column(length = 120)
    private String createdBy;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(length = 120)
    private String updatedBy;

    private LocalDateTime updatedAt;

    @PrePersist
    void prePersist() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}

