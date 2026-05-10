package com.hotel.backend.housekeeping.dto;

import java.time.LocalDateTime;

public record HousekeepingTaskResponse(
        Long id,
        Long roomId,
        String roomNumber,
        Long stayId,
        String status,
        String note,
        LocalDateTime requestedAt,
        LocalDateTime completedAt,
        String assignedToEmail
) {
}
