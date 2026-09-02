package com.carbontrack.controller;

import com.carbontrack.dto.ActivityTypeRequest;
import com.carbontrack.dto.ActivityTypeResponse;
import com.carbontrack.dto.EmissionPreviewResponse;
import com.carbontrack.service.ActivityTypeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ActivityTypeController {
    private final ActivityTypeService service;
    public ActivityTypeController(ActivityTypeService service) { this.service = service; }

    @GetMapping("/activity-types")
    public ResponseEntity<List<ActivityTypeResponse>> getAll(
            @RequestParam(required = false) Long categoryId) {
        return ResponseEntity.ok(service.getAll(categoryId));
    }

    @GetMapping("/activity-types/{id}/emission-preview")
    public ResponseEntity<EmissionPreviewResponse> preview(
            @PathVariable Long id, @RequestParam BigDecimal quantity) {
        return ResponseEntity.ok(service.preview(id, quantity));
    }

    @PostMapping("/admin/activity-types")
    public ResponseEntity<ActivityTypeResponse> create(
            @Valid @RequestBody ActivityTypeRequest req, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(req, auth.getName()));
    }

    @PutMapping("/admin/activity-types/{id}")
    public ResponseEntity<ActivityTypeResponse> update(
            @PathVariable Long id, @Valid @RequestBody ActivityTypeRequest req, Authentication auth) {
        return ResponseEntity.ok(service.update(id, req, auth.getName()));
    }

    @DeleteMapping("/admin/activity-types/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}

