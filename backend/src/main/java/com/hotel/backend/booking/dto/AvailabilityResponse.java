package com.hotel.backend.booking.dto;

import java.time.LocalDate;

public record AvailabilityResponse(
        Long roomId,
        LocalDate checkInDate,
        LocalDate checkOutDate,
        boolean available
) {
}
