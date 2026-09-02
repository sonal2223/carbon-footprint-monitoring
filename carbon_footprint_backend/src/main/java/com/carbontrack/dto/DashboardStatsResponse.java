package com.carbontrack.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * Field names here are deliberately matched 1:1 with what
 * frontend/src/pages/admin/AdminDashboard.jsx reads
 * (stats.totalRegisteredUsers, stats.maleUsersCount, etc.)
 * so the widget works with zero frontend changes.
 */
@Getter
@AllArgsConstructor
public class DashboardStatsResponse {
    private long totalRegisteredUsers;
    private long totalActiveUsers;
    private long totalPendingUsers;
    private long totalApprovedUsers;
    private long totalRejectedUsers;
    private long maleUsersCount;
    private long femaleUsersCount;
}

