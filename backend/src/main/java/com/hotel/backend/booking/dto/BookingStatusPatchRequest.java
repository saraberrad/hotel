package com.hotel.backend.booking.dto;

import com.hotel.backend.booking.entity.BookingStatus;
import jakarta.validation.constraints.NotNull;

public record BookingStatusPatchRequest(
        @NotNull BookingStatus status
) {
}
