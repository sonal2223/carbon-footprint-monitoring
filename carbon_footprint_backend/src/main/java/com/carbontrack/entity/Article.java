package com.carbontrack.entity;

import com.carbontrack.entity.Admin;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "articles", uniqueConstraints = @UniqueConstraint(name = "uk_article_slug", columnNames = "slug"), indexes = @Index(name = "idx_article_status", columnList = "status"))
@Getter @Setter @NoArgsConstructor
public class Article {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, length = 180) private String title;
    @Column(nullable = false, length = 200) private String slug;
    @Column(length = 500) private String summary;
    @Column(nullable = false, columnDefinition = "TEXT") private String content;
    @Column(length = 500) private String coverImage;
    @Column(length = 100) private String category;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "author_id") private Admin author;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) private ArticleStatus status = ArticleStatus.DRAFT;
    private LocalDateTime publishedAt;
    @Column(nullable = false, updatable = false) private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt;
    @PreUpdate void onUpdate() { updatedAt = LocalDateTime.now(); }
}
