package com.hotel.backend.stay.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record StayResponse(
        Long id,
        Long bookingId,
        Long roomId,
        String roomNumber,
        Long customerId,
        String customerFirstName,
        String customerLastName,
        LocalDateTime checkInAt,
        LocalDateTime checkOutAt,
        String status,
        BigDecimal totalAmount
) {
}
