package com.hotel.backend.room.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record RoomTypeCreateRequest(
        @NotBlank String code,
        @NotBlank String name,
        @NotNull @PositiveOrZero BigDecimal basePrice,
        String description
) {
}

