package com.hotel.backend.dashboard.dto;

public record RoomDemandRow(
        String roomNumber,
        long reservationCount
) {
}
