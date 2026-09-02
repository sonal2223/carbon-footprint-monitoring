package com.carbontrack.repository;
import com.carbontrack.entity.Goal;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface GoalRepository extends JpaRepository<Goal, Long> {
    List<Goal> findByUser_IdOrderByYearDescMonthDesc(Long userId);
    Optional<Goal> findByIdAndUser_Id(Long id, Long userId);
    Optional<Goal> findByUser_IdAndMonthAndYear(Long userId, Integer month, Integer year);
}
