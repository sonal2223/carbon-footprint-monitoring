package com.carbontrack.controller;

import com.carbontrack.dto.EmissionFactorRequest;
import com.carbontrack.dto.EmissionFactorResponse;
import com.carbontrack.service.EmissionFactorService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class EmissionFactorController {
    private final EmissionFactorService service;
    public EmissionFactorController(EmissionFactorService service) { this.service = service; }

    @GetMapping("/admin/emission-factors")
    public ResponseEntity<List<EmissionFactorResponse>> getAll(
            @RequestParam(required = false) Long activityTypeId) {
        return ResponseEntity.ok(service.getAll(activityTypeId));
    }

    @PostMapping("/admin/emission-factors")
    public ResponseEntity<EmissionFactorResponse> create(
            @Valid @RequestBody EmissionFactorRequest req, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(req, auth.getName()));
    }

    @PutMapping("/admin/emission-factors/{id}")
    public ResponseEntity<EmissionFactorResponse> update(
            @PathVariable Long id, @Valid @RequestBody EmissionFactorRequest req, Authentication auth) {
        return ResponseEntity.ok(service.update(id, req, auth.getName()));
    }

    @DeleteMapping("/admin/emission-factors/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}

