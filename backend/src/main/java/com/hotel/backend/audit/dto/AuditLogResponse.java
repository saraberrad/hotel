package com.hotel.backend.audit.dto;

import java.time.LocalDateTime;

public record AuditLogResponse(
        Long id,
        String actorEmail,
        String action,
        String targetType,
        String targetId,
        String details,
        LocalDateTime createdAt
) {
}
