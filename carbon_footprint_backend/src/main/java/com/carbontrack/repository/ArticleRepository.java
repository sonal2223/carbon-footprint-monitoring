package com.carbontrack.repository;
import com.carbontrack.entity.Article;
import com.carbontrack.entity.ArticleStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface ArticleRepository extends JpaRepository<Article, Long> {
    Optional<Article> findBySlugAndStatus(String slug, ArticleStatus status);
    List<Article> findByStatusOrderByPublishedAtDesc(ArticleStatus status);
    List<Article> findAllByOrderByUpdatedAtDescCreatedAtDesc();
    boolean existsBySlug(String slug);
    boolean existsBySlugAndIdNot(String slug, Long id);
}
