package com.hotel.backend.room.dto;

import java.math.BigDecimal;

public record RoomTypeResponse(
        Long id,
        String code,
        String name,
        BigDecimal basePrice,
        String description
) {
}

