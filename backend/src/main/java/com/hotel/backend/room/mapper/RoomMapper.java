package com.hotel.backend.room.mapper;

import com.hotel.backend.room.dto.RoomResponse;
import com.hotel.backend.room.dto.RoomTypeResponse;
import com.hotel.backend.room.entity.Room;
import com.hotel.backend.room.entity.RoomType;
import org.springframework.stereotype.Component;

@Component
public class RoomMapper {

    public RoomTypeResponse toRoomTypeResponse(RoomType entity) {
        return new RoomTypeResponse(
                entity.getId(),
                entity.getCode(),
                entity.getName(),
                entity.getBasePrice(),
                entity.getDescription()
        );
    }

    public RoomResponse toRoomResponse(Room entity) {
        return new RoomResponse(
                entity.getId(),
                entity.getRoomNumber(),
                entity.getCapacity(),
                entity.getFloorNumber(),
                entity.getDescription(),
                entity.getStatus() == null ? null : entity.getStatus().name(),
                entity.getRoomType() == null ? null : toRoomTypeResponse(entity.getRoomType())
        );
    }
}

