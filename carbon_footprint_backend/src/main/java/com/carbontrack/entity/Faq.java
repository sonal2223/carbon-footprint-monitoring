package com.carbontrack.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "faqs", indexes = @Index(name = "idx_faq_visibility", columnList = "user_type,active,display_order"))
@Getter @Setter @NoArgsConstructor
public class Faq {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, length = 300) private String question;
    @Column(nullable = false, columnDefinition = "TEXT") private String answer;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30) private FaqCategory category;
    @Enumerated(EnumType.STRING) @Column(name = "user_type", nullable = false, length = 20) private FaqUserType userType;
    @Column(nullable = false) private boolean active = true;
    @Column(nullable = false) private Integer displayOrder = 0;
    @Column(nullable = false, updatable = false) private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt;
    @PreUpdate void onUpdate() { updatedAt = LocalDateTime.now(); }
}
