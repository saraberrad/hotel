package com.hotel.backend.room.dto;

public record RoomResponse(
        Long id,
        String roomNumber,
        int capacity,
        Integer floorNumber,
        String description,
        String status,
        RoomTypeResponse roomType
) {
}

