package com.carbontrack.controller;

import com.carbontrack.dto.*;
import com.carbontrack.entity.User;
import com.carbontrack.exception.UnauthorizedException;
import com.carbontrack.repository.UserRepository;
import com.carbontrack.service.ActivityLogService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/user/activities")
public class ActivityLogController {

    private final ActivityLogService service;
    private final UserRepository userRepository;

    public ActivityLogController(
            ActivityLogService service,
            UserRepository userRepository) {
        this.service = service;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<ActivityLogResponse>> getMine(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to,
            Authentication auth) {

        return ResponseEntity.ok(
                service.getMine(currentUserId(auth), categoryId, from, to));
    }

    @GetMapping("/summary")
    public ResponseEntity<EmissionSummaryResponse> summary(Authentication auth) {
        return ResponseEntity.ok(service.summary(currentUserId(auth)));
    }

    @PostMapping
    public ResponseEntity<ActivityLogResponse> create(
            @Valid @RequestBody ActivityLogRequest req,
            Authentication auth) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.create(currentUserId(auth), req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ActivityLogResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody ActivityLogUpdateRequest req,
            Authentication auth) {

        return ResponseEntity.ok(
                service.update(currentUserId(auth), id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            Authentication auth) {

        service.delete(currentUserId(auth), id);

        return ResponseEntity.noContent().build();
    }

    private Long currentUserId(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() ->
                        new UnauthorizedException("Authenticated user not found."));

        return user.getId();
    }
}