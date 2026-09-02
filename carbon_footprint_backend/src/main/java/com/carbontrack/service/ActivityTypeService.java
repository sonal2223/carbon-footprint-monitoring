package com.carbontrack.service;

import com.carbontrack.dto.ActivityTypeRequest;
import com.carbontrack.dto.ActivityTypeResponse;
import com.carbontrack.dto.EmissionPreviewResponse;
import com.carbontrack.entity.ActivityType;
import com.carbontrack.entity.Category;
import com.carbontrack.entity.MasterDataStatus;
import com.carbontrack.exception.BadRequestException;
import com.carbontrack.exception.ResourceNotFoundException;
import com.carbontrack.repository.ActivityTypeRepository;
import com.carbontrack.repository.CategoryRepository;
import com.carbontrack.repository.EmissionFactorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class ActivityTypeService {
    private final ActivityTypeRepository repository;
    private final CategoryRepository categoryRepository;
    private final EmissionFactorRepository emissionFactorRepository;

    public ActivityTypeService(ActivityTypeRepository repository, CategoryRepository categoryRepository,
                               EmissionFactorRepository emissionFactorRepository) {
        this.repository = repository;
        this.categoryRepository = categoryRepository;
        this.emissionFactorRepository = emissionFactorRepository;
    }

    @Transactional(readOnly = true)
    public List<ActivityTypeResponse> getAll(Long categoryId) {
        List<ActivityType> list = categoryId == null
                ? repository.findAllByOrderByDisplayOrderAscActivityNameAsc()
                : repository.findByCategory_CategoryIdOrderByDisplayOrderAscActivityNameAsc(categoryId);
        return list.stream().map(ActivityTypeResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ActivityType findEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Activity type not found."));
    }

    @Transactional
    public ActivityTypeResponse create(ActivityTypeRequest req, String actor) {
        validate(req, null);
        ActivityType a = new ActivityType();
        apply(a, req);
        a.setCreatedBy(actor);
        a.setUpdatedBy(actor);
        return ActivityTypeResponse.from(repository.saveAndFlush(a));
    }

    @Transactional
    public ActivityTypeResponse update(Long id, ActivityTypeRequest req, String actor) {
        validate(req, id);
        ActivityType a = findEntity(id);
        apply(a, req);
        a.setUpdatedBy(actor);
        return ActivityTypeResponse.from(repository.saveAndFlush(a));
    }

    @Transactional
    public void delete(Long id) {
        ActivityType a = findEntity(id);
        if (!emissionFactorRepository.findByActivityType_ActivityTypeIdOrderByEffectiveFromDesc(id).isEmpty()) {
            throw new BadRequestException("Cannot delete an activity type that has emission factors.");
        }
        repository.delete(a);
    }

    @Transactional(readOnly = true)
    public EmissionPreviewResponse preview(Long activityTypeId, BigDecimal quantity) {
        if (quantity == null || quantity.signum() <= 0) {
            throw new BadRequestException("Quantity must be greater than zero.");
        }
        ActivityType a = findEntity(activityTypeId);
        validateQuantity(a, quantity);
        var factor = emissionFactorRepository.findByActivityType_ActivityTypeIdAndStatusOrderByEffectiveFromDesc(
                        activityTypeId, MasterDataStatus.ACTIVE).stream().findFirst()
                .orElseThrow(() -> new BadRequestException("No active emission factor is configured for this activity."));
        BigDecimal total = quantity.multiply(factor.getEmissionFactor()).setScale(2, RoundingMode.HALF_UP);
        return new EmissionPreviewResponse(quantity, factor.getEmissionFactor(), a.getUnit(), total);
    }

    private void validate(ActivityTypeRequest req, Long id) {
        if (req.getCategoryId() == null) throw new BadRequestException("Category is mandatory.");
        Category category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found."));
        if (category.getStatus() != MasterDataStatus.ACTIVE) throw new BadRequestException("Selected category is inactive.");
        if (req.getActivityName() == null || req.getActivityName().isBlank()) throw new BadRequestException("Activity name is mandatory.");
        if (req.getUnit() == null || req.getUnit().isBlank()) throw new BadRequestException("Unit is mandatory.");
        String name = req.getActivityName().trim();
        if (id == null ? repository.existsByActivityNameIgnoreCaseAndCategory_CategoryId(name, req.getCategoryId())
                : repository.existsByActivityNameIgnoreCaseAndCategory_CategoryIdAndActivityTypeIdNot(name, req.getCategoryId(), id)) {
            throw new BadRequestException("Activity name must be unique within the category.");
        }
        String code = req.getActivityCode() == null ? "" : req.getActivityCode().trim();
        if (!code.isBlank() && (id == null ? repository.existsByActivityCodeIgnoreCase(code)
                : repository.existsByActivityCodeIgnoreCaseAndActivityTypeIdNot(code, id))) {
            throw new BadRequestException("Activity code must be unique.");
        }
        if (req.getMinQuantity() != null && req.getMinQuantity().signum() < 0) throw new BadRequestException("Minimum quantity cannot be negative.");
        if (req.getMaxQuantity() != null && req.getMinQuantity() != null && req.getMaxQuantity().compareTo(req.getMinQuantity()) < 0)
            throw new BadRequestException("Maximum quantity cannot be less than minimum quantity.");
        if (req.getDefaultQuantity() != null) validateRange(req.getDefaultQuantity(), req.getMinQuantity(), req.getMaxQuantity());
        if (req.getStatus() == null) throw new BadRequestException("Status is mandatory.");
    }

    private void apply(ActivityType a, ActivityTypeRequest req) {
        a.setCategory(categoryRepository.getReferenceById(req.getCategoryId()));
        a.setActivityCode(blankToNull(req.getActivityCode()));
        a.setActivityName(req.getActivityName().trim());
        a.setDescription(blankToNull(req.getDescription()));
        a.setUnit(req.getUnit().trim());
        a.setMinQuantity(req.getMinQuantity() == null ? BigDecimal.ZERO : req.getMinQuantity());
        a.setMaxQuantity(req.getMaxQuantity());
        a.setDefaultQuantity(req.getDefaultQuantity());
        a.setDisplayOrder(req.getDisplayOrder());
        a.setIcon(blankToNull(req.getIcon()));
        a.setStatus(req.getStatus());
        a.setRemarks(blankToNull(req.getRemarks()));
    }

    private void validateQuantity(ActivityType a, BigDecimal q) {
        validateRange(q, a.getMinQuantity(), a.getMaxQuantity());
        if (a.getStatus() != MasterDataStatus.ACTIVE) throw new BadRequestException("Activity type is inactive.");
        if (a.getCategory().getStatus() != MasterDataStatus.ACTIVE) throw new BadRequestException("Category is inactive.");
    }

    private void validateRange(BigDecimal q, BigDecimal min, BigDecimal max) {
        if (min != null && q.compareTo(min) < 0) throw new BadRequestException("Quantity is below the minimum allowed value.");
        if (max != null && q.compareTo(max) > 0) throw new BadRequestException("Quantity exceeds the maximum allowed value.");
    }

    private String blankToNull(String s) { return s == null || s.isBlank() ? null : s.trim(); }
}
