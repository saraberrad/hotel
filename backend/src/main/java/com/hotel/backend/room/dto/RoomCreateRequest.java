package com.hotel.backend.room.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record RoomCreateRequest(
        @NotBlank String roomNumber,
        @NotNull Long roomTypeId,
        @Min(1) int capacity,
        Integer floorNumber,
        String description
) {
}

