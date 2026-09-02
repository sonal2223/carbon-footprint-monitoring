package com.carbontrack.entity;

import com.carbontrack.entity.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "alerts", indexes = {
        @Index(name = "idx_alert_user_status", columnList = "user_id,status"),
        @Index(name = "idx_alert_user_month", columnList = "user_id,alert_month,alert_year")
})
@Getter @Setter @NoArgsConstructor
public class Alert {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "user_id", nullable = false) private User user;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30) private AlertType type;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) private AlertStatus status = AlertStatus.UNREAD;
    @Column(nullable = false, length = 160) private String title;
    @Column(nullable = false, columnDefinition = "TEXT") private String message;
    @Column(name = "source_key", nullable = false, length = 180) private String sourceKey;
    @Column(name = "alert_month", nullable = false) private Integer month;
    @Column(name = "alert_year", nullable = false) private Integer year;
    @Column(nullable = false) private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime readAt;
    private LocalDateTime dismissedAt;
}
