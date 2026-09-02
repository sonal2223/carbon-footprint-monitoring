package com.carbontrack.service;

import com.carbontrack.dto.ActivityLogRequest;
import com.carbontrack.dto.ActivityLogResponse;
import com.carbontrack.dto.ActivityLogUpdateRequest;
import com.carbontrack.dto.EmissionSummaryResponse;
import com.carbontrack.entity.ActivityLog;
import com.carbontrack.entity.ActivityType;
import com.carbontrack.entity.Category;
import com.carbontrack.entity.EmissionFactor;
import com.carbontrack.entity.MasterDataStatus;
import com.carbontrack.entity.User;
import com.carbontrack.entity.UserStatus;
import com.carbontrack.exception.BadRequestException;
import com.carbontrack.exception.ResourceNotFoundException;
import com.carbontrack.repository.ActivityLogRepository;
import com.carbontrack.repository.ActivityTypeRepository;
import com.carbontrack.repository.CategoryRepository;
import com.carbontrack.repository.EmissionFactorRepository;
import com.carbontrack.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
public class ActivityLogService {

    private final ActivityLogRepository logRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ActivityTypeRepository activityTypeRepository;
    private final EmissionFactorRepository factorRepository;
    private final RecommendationService recommendationService;
    private final GoalService goalService;

    public ActivityLogService(
            ActivityLogRepository logRepository,
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            ActivityTypeRepository activityTypeRepository,
            EmissionFactorRepository factorRepository,
            RecommendationService recommendationService,
            GoalService goalService) {

        this.logRepository = logRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.activityTypeRepository = activityTypeRepository;
        this.factorRepository = factorRepository;
        this.recommendationService = recommendationService;
        this.goalService = goalService;
    }

    // =========================================================
    // GET MY ACTIVITY LOGS
    // =========================================================

    @Transactional(readOnly = true)
    public List<ActivityLogResponse> getMine(
            Long userId,
            Long categoryId,
            LocalDate from,
            LocalDate to) {

        validateDates(from, to);

        List<ActivityLog> logs;

        if (categoryId != null && from != null && to != null) {

            logs = logRepository
                    .findByUser_IdAndCategory_CategoryIdAndActivityDateBetweenOrderByActivityDateDescCreatedAtDesc(
                            userId,
                            categoryId,
                            from,
                            to
                    );

        } else if (categoryId != null) {

            logs = logRepository
                    .findByUser_IdAndCategory_CategoryIdOrderByActivityDateDescCreatedAtDesc(
                            userId,
                            categoryId
                    );

        } else if (from != null && to != null) {

            logs = logRepository
                    .findByUser_IdAndActivityDateBetweenOrderByActivityDateDescCreatedAtDesc(
                            userId,
                            from,
                            to
                    );

        } else {

            logs = logRepository
                    .findByUser_IdOrderByActivityDateDescCreatedAtDesc(userId);
        }

        return logs.stream()
                .map(ActivityLogResponse::from)
                .toList();
    }

    // =========================================================
    // CREATE ACTIVITY LOG
    // =========================================================

    @Transactional
    public ActivityLogResponse create(
            Long userId,
            ActivityLogRequest req) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found.")
                );

        if (user.getStatus() != UserStatus.APPROVED || !user.isActive()) {
            throw new BadRequestException(
                    "Your account is not active. Complete first-time password reset first."
            );
        }

        Category category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Category not found.")
                );

        ActivityType type = activityTypeRepository.findById(req.getActivityTypeId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Activity type not found.")
                );

        validateRelationship(category, type);

        validateQuantity(type, req.getQuantity());

        EmissionFactor factor =
                findFactor(
                        type.getActivityTypeId(),
                        req.getActivityDate()
                );

        ActivityLog log = new ActivityLog();

        log.setUser(user);
        log.setCategory(category);
        log.setActivityType(type);

        log.setQuantity(req.getQuantity());

        log.setUnit(type.getUnit());

        log.setEmissionFactor(
                factor.getEmissionFactor()
        );

        log.setTotalEmission(
                calculate(
                        req.getQuantity(),
                        factor.getEmissionFactor()
                )
        );

        log.setActivityDate(
                req.getActivityDate()
        );

        log.setNotes(
                req.getNotes()
        );

        ActivityLog savedLog =
                logRepository.save(log);

        // Milestone 3 flow: activity -> emission -> recommendations/alerts -> goal progress.
        recommendationService.analyze(userId);
        goalService.progress(userId);

        return ActivityLogResponse.from(savedLog);
    }

    // =========================================================
    // UPDATE ACTIVITY LOG
    // =========================================================

    @Transactional
    public ActivityLogResponse update(
            Long userId,
            Long id,
            ActivityLogUpdateRequest req) {

        ActivityLog log =
                logRepository
                        .findByActivityLogIdAndUser_Id(id, userId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Activity log not found."
                                )
                        );

        validateQuantity(
                log.getActivityType(),
                req.getQuantity()
        );

        EmissionFactor factor =
                findFactor(
                        log.getActivityType().getActivityTypeId(),
                        req.getActivityDate()
                );

        log.setQuantity(
                req.getQuantity()
        );

        log.setActivityDate(
                req.getActivityDate()
        );

        log.setEmissionFactor(
                factor.getEmissionFactor()
        );

        log.setTotalEmission(
                calculate(
                        req.getQuantity(),
                        factor.getEmissionFactor()
                )
        );

        log.setNotes(
                req.getNotes()
        );

        ActivityLog updatedLog =
                logRepository.save(log);

        recommendationService.analyze(userId);
        goalService.progress(userId);

        return ActivityLogResponse.from(updatedLog);
    }

    // =========================================================
    // DELETE ACTIVITY LOG
    // =========================================================

    @Transactional
    public void delete(
            Long userId,
            Long id) {

        ActivityLog log =
                logRepository
                        .findByActivityLogIdAndUser_Id(id, userId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Activity log not found."
                                )
                        );

        logRepository.delete(log);

        recommendationService.analyze(userId);
        goalService.progress(userId);
    }

    // =========================================================
    // EMISSION SUMMARY
    // =========================================================

    @Transactional(readOnly = true)
    public EmissionSummaryResponse summary(
            Long userId) {

        BigDecimal total =
                nvl(
                        logRepository.sumEmissionByUser(userId)
                );

        LocalDate first =
                YearMonth.now().atDay(1);

        LocalDate last =
                YearMonth.now().atEndOfMonth();

        BigDecimal month =
                nvl(
                        logRepository.sumEmissionByUserBetween(
                                userId,
                                first,
                                last
                        )
                );

        List<EmissionSummaryResponse.CategoryEmissionSummary>
                byCategory =

                logRepository.sumEmissionByCategory(userId)
                        .stream()
                        .map(row ->
                                new EmissionSummaryResponse.CategoryEmissionSummary(
                                        (String) row[0],
                                        nvl((BigDecimal) row[1])
                                )
                        )
                        .toList();

        return new EmissionSummaryResponse(
                total,
                month,
                logRepository.countByUser_Id(userId),
                byCategory
        );
    }

    // =========================================================
    // FIND EMISSION FACTOR
    // =========================================================

    private EmissionFactor findFactor(
            Long activityTypeId,
            LocalDate date) {

        return factorRepository
                .findByActivityType_ActivityTypeIdAndStatusOrderByEffectiveFromDesc(
                        activityTypeId,
                        MasterDataStatus.ACTIVE
                )
                .stream()
                .filter(factor ->

                        (
                                factor.getEffectiveFrom() == null
                                        ||
                                        !date.isBefore(
                                                factor.getEffectiveFrom()
                                        )
                        )

                                &&

                                (
                                        factor.getEffectiveTo() == null
                                                ||
                                                !date.isAfter(
                                                        factor.getEffectiveTo()
                                                )
                                )
                )
                .findFirst()
                .orElseThrow(() ->
                        new BadRequestException(
                                "No active emission factor is available " +
                                        "for this activity on " + date + "."
                        )
                );
    }

    // =========================================================
    // VALIDATE CATEGORY AND ACTIVITY TYPE
    // =========================================================

    private void validateRelationship(
            Category category,
            ActivityType type) {

        if (!type.getCategory()
                .getCategoryId()
                .equals(category.getCategoryId())) {

            throw new BadRequestException(
                    "Activity type does not belong to the selected category."
            );
        }

        if (category.getStatus() != MasterDataStatus.ACTIVE) {

            throw new BadRequestException(
                    "Category is inactive."
            );
        }

        if (type.getStatus() != MasterDataStatus.ACTIVE) {

            throw new BadRequestException(
                    "Activity type is inactive."
            );
        }
    }

    // =========================================================
    // VALIDATE QUANTITY
    // =========================================================

    private void validateQuantity(
            ActivityType type,
            BigDecimal quantity) {

        if (quantity == null ||
                quantity.signum() <= 0) {

            throw new BadRequestException(
                    "Quantity must be greater than zero."
            );
        }

        if (type.getMinQuantity() != null &&
                quantity.compareTo(
                        type.getMinQuantity()
                ) < 0) {

            throw new BadRequestException(
                    "Quantity must be at least " +
                            type.getMinQuantity() +
                            " " +
                            type.getUnit() +
                            "."
            );
        }

        if (type.getMaxQuantity() != null &&
                quantity.compareTo(
                        type.getMaxQuantity()
                ) > 0) {

            throw new BadRequestException(
                    "Quantity cannot exceed " +
                            type.getMaxQuantity() +
                            " " +
                            type.getUnit() +
                            "."
            );
        }
    }

    // =========================================================
    // CALCULATE TOTAL EMISSION
    // =========================================================

    private BigDecimal calculate(
            BigDecimal quantity,
            BigDecimal factor) {

        return quantity
                .multiply(factor)
                .setScale(
                        2,
                        RoundingMode.HALF_UP
                );
    }

    // =========================================================
    // NULL VALUE HANDLER
    // =========================================================

    private BigDecimal nvl(
            BigDecimal value) {

        return value == null
                ? BigDecimal.ZERO
                : value;
    }

    // =========================================================
    // VALIDATE DATES
    // =========================================================

    private void validateDates(
            LocalDate from,
            LocalDate to) {

        if (from != null &&
                to != null &&
                to.isBefore(from)) {

            throw new BadRequestException(
                    "The end date cannot be before the start date."
            );
        }
    }
}