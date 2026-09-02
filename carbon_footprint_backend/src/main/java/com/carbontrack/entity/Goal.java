package com.carbontrack.entity;

import com.carbontrack.entity.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "goals", uniqueConstraints = @UniqueConstraint(name = "uk_goal_user_month", columnNames = {"user_id", "goal_month", "goal_year"}), indexes = @Index(name = "idx_goal_user", columnList = "user_id"))
@Getter @Setter @NoArgsConstructor
public class Goal {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "user_id", nullable = false)
    private User user;
    @Column(name = "target_emission", nullable = false, precision = 15, scale = 4)
    private BigDecimal targetEmission;
    @Column(name = "current_emission", nullable = false, precision = 15, scale = 4)
    private BigDecimal currentEmission = BigDecimal.ZERO;
    @Column(name = "goal_month", nullable = false) private Integer month;
    @Column(name = "goal_year", nullable = false) private Integer year;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) private GoalStatus status = GoalStatus.ACTIVE;
    @Column(nullable = false) private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt;
    private LocalDateTime achievedAt;
    @PreUpdate void onUpdate() { updatedAt = LocalDateTime.now(); }
}
