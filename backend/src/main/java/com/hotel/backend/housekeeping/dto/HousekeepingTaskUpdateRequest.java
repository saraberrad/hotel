package com.hotel.backend.housekeeping.dto;

import com.hotel.backend.housekeeping.entity.HousekeepingTaskStatus;
import jakarta.validation.constraints.NotNull;

public record HousekeepingTaskUpdateRequest(
        @NotNull HousekeepingTaskStatus status,
        String note
) {
}
