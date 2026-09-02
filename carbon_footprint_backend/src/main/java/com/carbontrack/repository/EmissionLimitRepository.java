package com.carbontrack.repository;
import com.carbontrack.entity.EmissionLimit;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface EmissionLimitRepository extends JpaRepository<EmissionLimit, Long> {
    List<EmissionLimit> findByActiveTrueOrderByIdAsc();
    List<EmissionLimit> findAllByOrderByIdDesc();
}
