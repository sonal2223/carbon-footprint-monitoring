package com.carbontrack.repository;

import com.carbontrack.entity.ActivityType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ActivityTypeRepository extends JpaRepository<ActivityType, Long> {
    List<ActivityType> findAllByOrderByDisplayOrderAscActivityNameAsc();
    List<ActivityType> findByCategory_CategoryIdOrderByDisplayOrderAscActivityNameAsc(Long categoryId);
    boolean existsByActivityNameIgnoreCaseAndCategory_CategoryId(String activityName, Long categoryId);
    boolean existsByActivityNameIgnoreCaseAndCategory_CategoryIdAndActivityTypeIdNot(String activityName, Long categoryId, Long id);
    boolean existsByActivityCodeIgnoreCase(String activityCode);
    boolean existsByActivityCodeIgnoreCaseAndActivityTypeIdNot(String activityCode, Long id);
    long countByCategory_CategoryId(Long categoryId);
}


