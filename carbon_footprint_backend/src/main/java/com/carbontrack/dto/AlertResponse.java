package com.carbontrack.dto;
import com.carbontrack.entity.Alert;
public record AlertResponse(Long id,String type,String status,String title,String message,String createdAt) { public static AlertResponse from(Alert a){return new AlertResponse(a.getId(),a.getType().name(),a.getStatus().name(),a.getTitle(),a.getMessage(),a.getCreatedAt().toString());} }
