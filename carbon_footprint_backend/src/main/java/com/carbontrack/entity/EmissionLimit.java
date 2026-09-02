package com.carbontrack.entity;

import com.carbontrack.entity.ActivityType;
import com.carbontrack.entity.Category;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "emission_limits", indexes = {
        @Index(name = "idx_limit_category", columnList = "category_id"),
        @Index(name = "idx_limit_activity_type", columnList = "activity_type_id")
})
@Getter @Setter @NoArgsConstructor
public class EmissionLimit {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "category_id") private Category category;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "activity_type_id") private ActivityType activityType;
    @Column(name = "monthly_limit", nullable = false, precision = 15, scale = 4) private BigDecimal monthlyLimit;
    @Column(nullable = false) private boolean active = true;
    @Column(nullable = false, updatable = false) private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt;
    @PreUpdate void onUpdate() { updatedAt = LocalDateTime.now(); }
}
