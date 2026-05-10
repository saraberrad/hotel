package com.hotel.backend.stay.mapper;

import com.hotel.backend.stay.dto.StayResponse;
import com.hotel.backend.stay.entity.Stay;
import org.springframework.stereotype.Component;

@Component
public class StayMapper {

    public StayResponse toResponse(Stay s) {
        return new StayResponse(
                s.getId(),
                s.getBooking().getId(),
                s.getRoom().getId(),
                s.getRoom().getRoomNumber(),
                s.getCustomer().getId(),
                s.getCustomer().getFirstName(),
                s.getCustomer().getLastName(),
                s.getCheckInAt(),
                s.getCheckOutAt(),
                s.getStatus().name(),
                s.getTotalAmount()
        );
    }
}
