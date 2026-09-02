package com.carbontrack.controller;

import com.carbontrack.dto.AdminUserUpdateRequest;
import com.carbontrack.dto.DashboardStatsResponse;
import com.carbontrack.dto.MessageResponse;
import com.carbontrack.dto.UserResponse;
import com.carbontrack.service.AdminService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // ============================================================
    // DASHBOARD
    // ============================================================

    @GetMapping("/dashboard/stats")
    public ResponseEntity<DashboardStatsResponse> dashboardStats() {

        return ResponseEntity.ok(
                adminService.getDashboardStats()
        );
    }

    // ============================================================
    // GET ALL USERS
    // ============================================================

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> allUsers() {

        return ResponseEntity.ok(
                adminService.getAllUsers()
        );
    }

    // ============================================================
    // GET USERS BY STATUS
    // ============================================================

    @GetMapping("/users/status/{status}")
    public ResponseEntity<List<UserResponse>> usersByStatus(
            @PathVariable String status) {

        return ResponseEntity.ok(
                adminService.getUsersByStatus(status)
        );
    }

    // ============================================================
    // GET SINGLE USER
    // ============================================================

    @GetMapping("/users/{id}")
    public ResponseEntity<UserResponse> getUser(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adminService.getUserById(id)
        );
    }

    // ============================================================
    // UPDATE USER
    // ============================================================

    @PutMapping("/users/{id}")
    public ResponseEntity<UserResponse> updateUser(
            @PathVariable Long id,
            @RequestBody AdminUserUpdateRequest request) {

        return ResponseEntity.ok(
                adminService.updateUser(id, request)
        );
    }

    // ============================================================
    // DELETE USER
    // ============================================================

    @DeleteMapping("/users/{id}")
    public ResponseEntity<MessageResponse> deleteUser(
            @PathVariable Long id) {

        adminService.deleteUser(id);

        return ResponseEntity.ok(
                new MessageResponse(
                        "User deleted successfully."
                )
        );
    }

    // ============================================================
    // APPROVE USER
    // ============================================================

    @PutMapping("/users/{id}/approve")
    public ResponseEntity<MessageResponse> approve(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adminService.approveUser(id)
        );
    }

    // ============================================================
    // REJECT USER
    // ============================================================

    @PutMapping("/users/{id}/reject")
    public ResponseEntity<MessageResponse> reject(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adminService.rejectUser(id)
        );
    }

    // ============================================================
    // REGENERATE PASSWORD
    // ============================================================

    @PostMapping("/users/{id}/regenerate-password")
    public ResponseEntity<MessageResponse> regenerateTemporaryPassword(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adminService.regenerateTemporaryPassword(id)
        );
    }
}
