package com.carbontrack.repository;

import com.carbontrack.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    boolean existsByCategoryNameIgnoreCase(String categoryName);
    boolean existsByCategoryNameIgnoreCaseAndCategoryIdNot(String categoryName, Long categoryId);
    boolean existsByCategoryCodeIgnoreCase(String categoryCode);
    boolean existsByCategoryCodeIgnoreCaseAndCategoryIdNot(String categoryCode, Long categoryId);
    Optional<Category> findByCategoryNameIgnoreCase(String categoryName);
}
