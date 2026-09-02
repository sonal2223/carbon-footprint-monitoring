package com.carbontrack.service;

import com.carbontrack.dto.EmissionFactorRequest;
import com.carbontrack.dto.EmissionFactorResponse;
import com.carbontrack.entity.ActivityType;
import com.carbontrack.entity.EmissionFactor;
import com.carbontrack.entity.MasterDataStatus;
import com.carbontrack.exception.BadRequestException;
import com.carbontrack.exception.ResourceNotFoundException;
import com.carbontrack.repository.ActivityTypeRepository;
import com.carbontrack.repository.EmissionFactorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class EmissionFactorService {
    private final EmissionFactorRepository repository;
    private final ActivityTypeRepository activityTypeRepository;

    public EmissionFactorService(EmissionFactorRepository repository, ActivityTypeRepository activityTypeRepository) {
        this.repository = repository;
        this.activityTypeRepository = activityTypeRepository;
    }

    @Transactional(readOnly = true)
    public List<EmissionFactorResponse> getAll(Long activityTypeId) {
        List<EmissionFactor> list = activityTypeId == null
                ? repository.findAllByOrderByActivityType_ActivityNameAscEffectiveFromDesc()
                : repository.findByActivityType_ActivityTypeIdOrderByEffectiveFromDesc(activityTypeId);
        return list.stream().map(EmissionFactorResponse::from).toList();
    }

    @Transactional
    public EmissionFactorResponse create(EmissionFactorRequest req, String actor) {
        validate(req);
        EmissionFactor f = new EmissionFactor();
        apply(f, req);
        f.setCreatedBy(actor);
        f.setUpdatedBy(actor);
        return EmissionFactorResponse.from(repository.saveAndFlush(f));
    }

    @Transactional
    public EmissionFactorResponse update(Long id, EmissionFactorRequest req, String actor) {
        validate(req);
        if (id == null) throw new ResourceNotFoundException("Emission factor not found.");
        EmissionFactor f = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Emission factor not found."));
        apply(f, req);
        f.setUpdatedBy(actor);
        // Flush the update before returning so date/factor edits are persisted
        // immediately and the response always reflects the database state.
        return EmissionFactorResponse.from(repository.saveAndFlush(f));
    }

    @Transactional
    public void delete(Long id) {
        EmissionFactor f = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Emission factor not found."));
        repository.delete(f);
    }

    private void validate(EmissionFactorRequest req) {
        if (req.getActivityTypeId() == null) throw new BadRequestException("Activity type is mandatory.");
        ActivityType a = activityTypeRepository.findById(req.getActivityTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Activity type not found."));
        if (a.getStatus() != MasterDataStatus.ACTIVE) throw new BadRequestException("Selected activity type is inactive.");
        if (req.getEmissionFactor() == null || req.getEmissionFactor().signum() < 0)
            throw new BadRequestException("Emission factor must be zero or greater.");
        if (req.getUnit() == null || req.getUnit().isBlank()) throw new BadRequestException("Unit is mandatory.");
        if (req.getEffectiveFrom() != null && req.getEffectiveTo() != null
                && req.getEffectiveTo().isBefore(req.getEffectiveFrom())) {
            throw new BadRequestException("Effective-to date cannot be before effective-from date.");
        }
        if (req.getStatus() == null) throw new BadRequestException("Status is mandatory.");
    }

    private void apply(EmissionFactor f, EmissionFactorRequest req) {
        f.setActivityType(activityTypeRepository.getReferenceById(req.getActivityTypeId()));
        f.setEmissionFactor(req.getEmissionFactor());
        f.setUnit(req.getUnit().trim());
        f.setSourceName(blankToNull(req.getSourceName()));
        f.setSourceVersion(blankToNull(req.getSourceVersion()));
        f.setEffectiveFrom(req.getEffectiveFrom());
        f.setEffectiveTo(req.getEffectiveTo());
        f.setStatus(req.getStatus());
        f.setRemarks(blankToNull(req.getRemarks()));
    }

    private String blankToNull(String s) { return s == null || s.isBlank() ? null : s.trim(); }
}
