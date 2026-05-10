package com.hotel.backend.room.dto;

import java.time.Instant;

public record RoomStatusHistoryResponse(
        Long id,
        String oldStatus,
        String newStatus,
        String changedByEmail,
        String note,
        Instant changedAt
) {
}

