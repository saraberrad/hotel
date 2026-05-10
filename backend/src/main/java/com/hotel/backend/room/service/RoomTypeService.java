package com.hotel.backend.room.service;

import com.hotel.backend.room.dto.RoomTypeCreateRequest;
import com.hotel.backend.room.entity.RoomType;
import com.hotel.backend.room.repository.RoomTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RoomTypeService {

    private final RoomTypeRepository roomTypeRepository;

    @Transactional(readOnly = true)
    public List<RoomType> list() {
        return roomTypeRepository.findAll();
    }

    @Transactional
    public RoomType create(RoomTypeCreateRequest request) {
        if (roomTypeRepository.existsByCode(request.code())) {
            throw new IllegalArgumentException("Room type code already exists");
        }
        RoomType type = new RoomType();
        type.setCode(request.code().trim());
        type.setName(request.name().trim());
        type.setBasePrice(request.basePrice());
        type.setDescription(request.description());
        return roomTypeRepository.save(type);
    }
}

