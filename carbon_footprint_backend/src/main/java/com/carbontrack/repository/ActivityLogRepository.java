package com.carbontrack.repository;

import com.carbontrack.entity.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ActivityLogRepository
        extends JpaRepository<ActivityLog, Long> {

    // Get all activity logs for a user
    List<ActivityLog> findByUser_IdOrderByActivityDateDescCreatedAtDesc(
            Long userId
    );

    // Get activity logs for a user and category
    List<ActivityLog> findByUser_IdAndCategory_CategoryIdOrderByActivityDateDescCreatedAtDesc(
            Long userId,
            Long categoryId
    );

    // Get activity logs for a user within a date range
    List<ActivityLog> findByUser_IdAndActivityDateBetweenOrderByActivityDateDescCreatedAtDesc(
            Long userId,
            LocalDate from,
            LocalDate to
    );

    // Get activity logs for a user, category and date range
    List<ActivityLog> findByUser_IdAndCategory_CategoryIdAndActivityDateBetweenOrderByActivityDateDescCreatedAtDesc(
            Long userId,
            Long categoryId,
            LocalDate from,
            LocalDate to
    );

    // Find a specific activity log belonging to a specific user
    Optional<ActivityLog> findByActivityLogIdAndUser_Id(
            Long activityLogId,
            Long userId
    );

    // Count total activities for a user
    long countByUser_Id(
            Long userId
    );

    // Calculate total emission for a user
    @Query("""
            SELECT COALESCE(SUM(a.totalEmission), 0)
            FROM ActivityLog a
            WHERE a.user.id = :userId
            """)
    BigDecimal sumEmissionByUser(
            @Param("userId") Long userId
    );

    // Calculate total emission for the user within a date range
    @Query("""
            SELECT COALESCE(SUM(a.totalEmission), 0)
            FROM ActivityLog a
            WHERE a.user.id = :userId
              AND a.activityDate BETWEEN :from AND :to
            """)
    BigDecimal sumEmissionByUserBetween(
            @Param("userId") Long userId,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to
    );

    // Calculate emission grouped by category
    @Query("""
            SELECT a.category.categoryName,
                   COALESCE(SUM(a.totalEmission), 0)
            FROM ActivityLog a
            WHERE a.user.id = :userId
            GROUP BY a.category.categoryName
            ORDER BY a.category.categoryName
            """)
    List<Object[]> sumEmissionByCategory(
            @Param("userId") Long userId
    );
    @Query("""
            SELECT a.activityType.activityTypeId, a.activityType.activityName, a.category.categoryId, a.category.categoryName, COALESCE(SUM(a.totalEmission), 0)
            FROM ActivityLog a
            WHERE a.user.id = :userId AND a.activityDate BETWEEN :from AND :to
            GROUP BY a.activityType.activityTypeId, a.activityType.activityName, a.category.categoryId, a.category.categoryName
            ORDER BY COALESCE(SUM(a.totalEmission), 0) DESC
            """)
    List<Object[]> topEmissionActivities(@Param("userId") Long userId, @Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("""
            SELECT a.category.categoryId, a.category.categoryName, COALESCE(SUM(a.totalEmission), 0)
            FROM ActivityLog a
            WHERE a.user.id = :userId AND a.activityDate BETWEEN :from AND :to
            GROUP BY a.category.categoryId, a.category.categoryName
            """)
    List<Object[]> sumEmissionByCategoryBetween(@Param("userId") Long userId, @Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("""
            SELECT a.activityType.activityTypeId, a.activityType.activityName, a.category.categoryId, a.category.categoryName, COALESCE(SUM(a.totalEmission), 0)
            FROM ActivityLog a
            WHERE a.user.id = :userId AND a.activityDate BETWEEN :from AND :to
            GROUP BY a.activityType.activityTypeId, a.activityType.activityName, a.category.categoryId, a.category.categoryName
            """)
    List<Object[]> sumEmissionByActivityBetween(@Param("userId") Long userId, @Param("from") LocalDate from, @Param("to") LocalDate to);

}