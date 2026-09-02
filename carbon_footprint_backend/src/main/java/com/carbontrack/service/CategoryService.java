package com.carbontrack.service;

import com.carbontrack.dto.CategoryRequest;
import com.carbontrack.dto.CategoryResponse;
import com.carbontrack.entity.Category;
import com.carbontrack.entity.MasterDataStatus;
import com.carbontrack.exception.BadRequestException;
import com.carbontrack.exception.ResourceNotFoundException;
import com.carbontrack.repository.ActivityTypeRepository;
import com.carbontrack.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {
    private final CategoryRepository categoryRepository;
    private final ActivityTypeRepository activityTypeRepository;

    public CategoryService(CategoryRepository categoryRepository, ActivityTypeRepository activityTypeRepository) {
        this.categoryRepository = categoryRepository;
        this.activityTypeRepository = activityTypeRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> getAll() {
        return categoryRepository.findAll().stream()
                .sorted((a,b) -> {
                    int x = Integer.compare(a.getDisplayOrder() == null ? Integer.MAX_VALUE : a.getDisplayOrder(),
                            b.getDisplayOrder() == null ? Integer.MAX_VALUE : b.getDisplayOrder());
                    return x != 0 ? x : a.getCategoryName().compareToIgnoreCase(b.getCategoryName());
                })
                .map(CategoryResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public CategoryResponse get(Long id) {
        return CategoryResponse.from(findEntity(id));
    }

    @Transactional
    public CategoryResponse create(CategoryRequest req, String actor) {
        validate(req, null);
        Category c = new Category();
        apply(c, req);
        c.setCreatedBy(actor);
        c.setUpdatedBy(actor);
        return CategoryResponse.from(categoryRepository.saveAndFlush(c));
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest req, String actor) {
        validate(req, id);
        Category c = findEntity(id);
        apply(c, req);
        c.setUpdatedBy(actor);
        return CategoryResponse.from(categoryRepository.saveAndFlush(c));
    }

    @Transactional
    public void delete(Long id) {
        Category c = findEntity(id);
        if (activityTypeRepository.countByCategory_CategoryId(id) > 0) {
            throw new BadRequestException("Cannot delete a category that has activity types. Delete or move its activity types first.");
        }
        categoryRepository.delete(c);
    }

    @Transactional
    public CategoryResponse toggleStatus(Long id, String actor) {
        Category c = findEntity(id);
        c.setStatus(c.getStatus() == MasterDataStatus.ACTIVE ? MasterDataStatus.INACTIVE : MasterDataStatus.ACTIVE);
        c.setUpdatedBy(actor);
        return CategoryResponse.from(categoryRepository.saveAndFlush(c));
    }

    private Category findEntity(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found."));
    }

    private void validate(CategoryRequest req, Long id) {
        String name = req.getCategoryName() == null ? "" : req.getCategoryName().trim();
        String description = req.getDescription() == null ? "" : req.getDescription().trim();
        if (name.isBlank()) throw new BadRequestException("Category name cannot be empty.");
        if (description.isBlank()) throw new BadRequestException("Description is mandatory.");
        if (req.getStatus() == null) throw new BadRequestException("Status is mandatory.");
        if (id == null && categoryRepository.existsByCategoryNameIgnoreCase(name)
                || id != null && categoryRepository.existsByCategoryNameIgnoreCaseAndCategoryIdNot(name, id)) {
            throw new BadRequestException("Category name must be unique.");
        }
        String code = req.getCategoryCode() == null ? "" : req.getCategoryCode().trim();
        if (!code.isBlank() && (id == null
                ? categoryRepository.existsByCategoryCodeIgnoreCase(code)
                : categoryRepository.existsByCategoryCodeIgnoreCaseAndCategoryIdNot(code, id))) {
            throw new BadRequestException("Category code must be unique.");
        }
    }

    private void apply(Category c, CategoryRequest req) {
        c.setCategoryCode(blankToNull(req.getCategoryCode()));
        c.setCategoryName(req.getCategoryName().trim());
        c.setDescription(req.getDescription().trim());
        c.setIcon(blankToNull(req.getIcon()));
        c.setColorCode(blankToNull(req.getColorCode()));
        c.setImageUrl(blankToNull(req.getImageUrl()));
        c.setDisplayOrder(req.getDisplayOrder());
        c.setStatus(req.getStatus());
        c.setRemarks(blankToNull(req.getRemarks()));
    }

    private String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
