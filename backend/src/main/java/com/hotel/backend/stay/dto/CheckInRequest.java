package com.hotel.backend.stay.dto;

import jakarta.validation.constraints.NotNull;

public record CheckInRequest(
        @NotNull Long bookingId
) {
}
