package com.hotel.backend.booking.dto;

import com.hotel.backend.customer.dto.CustomerResponse;

import java.time.LocalDate;

public record BookingResponse(
        Long id,
        CustomerResponse customer,
        Long roomId,
        String roomNumber,
        LocalDate checkInDate,
        LocalDate checkOutDate,
        int guestsCount,
        String status,
        String paymentType,
        String notes,
        String createdByEmail
) {
}
