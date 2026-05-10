package com.hotel.backend.customer.dto;

import com.hotel.backend.booking.dto.BookingResponse;
import com.hotel.backend.stay.dto.StayResponse;

import java.util.List;

public record CustomerActivityResponse(
        List<BookingResponse> reservations,
        List<StayResponse> sejours
) {
}
