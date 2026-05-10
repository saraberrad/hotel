package com.hotel.backend.booking.mapper;

import com.hotel.backend.booking.dto.BookingResponse;
import com.hotel.backend.booking.entity.Booking;
import com.hotel.backend.customer.mapper.CustomerMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class BookingMapper {

    private final CustomerMapper customerMapper;

    public BookingResponse toResponse(Booking b) {
        return new BookingResponse(
                b.getId(),
                customerMapper.toResponse(b.getCustomer()),
                b.getRoom() == null ? null : b.getRoom().getId(),
                b.getRoom() == null ? null : b.getRoom().getRoomNumber(),
                b.getCheckInDate(),
                b.getCheckOutDate(),
                b.getGuestsCount(),
                b.getStatus().name(),
                b.getPaymentType(),
                b.getNotes(),
                b.getCreatedBy() == null ? null : b.getCreatedBy().getEmail()
        );
    }
}
