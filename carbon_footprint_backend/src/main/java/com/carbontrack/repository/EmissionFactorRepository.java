package com.carbontrack.repository;

import com.carbontrack.entity.EmissionFactor;
import com.carbontrack.entity.MasterDataStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmissionFactorRepository
        extends JpaRepository<EmissionFactor, Long> {

    List<EmissionFactor>
    findAllByOrderByActivityType_ActivityNameAscEffectiveFromDesc();

    List<EmissionFactor>
    findByActivityType_ActivityTypeIdOrderByEffectiveFromDesc(
            Long activityTypeId
    );

    List<EmissionFactor>
    findByActivityType_ActivityTypeIdAndStatusOrderByEffectiveFromDesc(
            Long activityTypeId,
            MasterDataStatus status
    );

    Optional<EmissionFactor>
    findActiveByActivityType_ActivityTypeId(
            Long activityTypeId
    );
}