package com.carbontrack.repository;
import com.carbontrack.entity.Alert;
import com.carbontrack.entity.AlertStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface AlertRepository extends JpaRepository<Alert, Long> {
    List<Alert> findByUser_IdOrderByCreatedAtDesc(Long userId);
    List<Alert> findByUser_IdAndStatusOrderByCreatedAtDesc(Long userId, AlertStatus status);
    Optional<Alert> findByIdAndUser_Id(Long id, Long userId);
    boolean existsByUser_IdAndSourceKeyAndMonthAndYear(Long userId, String sourceKey, Integer month, Integer year);
}
