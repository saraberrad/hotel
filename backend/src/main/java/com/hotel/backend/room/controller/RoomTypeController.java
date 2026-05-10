package com.hotel.backend.room.controller;

import com.hotel.backend.room.dto.RoomTypeCreateRequest;
import com.hotel.backend.room.dto.RoomTypeResponse;
import com.hotel.backend.room.mapper.RoomMapper;
import com.hotel.backend.room.service.RoomTypeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/room-types")
@RequiredArgsConstructor
public class RoomTypeController {

    private final RoomTypeService roomTypeService;
    private final RoomMapper mapper;

    @GetMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION','ROLE_HOUSEKEEPING')")
    public ResponseEntity<List<RoomTypeResponse>> list() {
        return ResponseEntity.ok(
                roomTypeService.list().stream().map(mapper::toRoomTypeResponse).toList()
        );
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER')")
    public ResponseEntity<RoomTypeResponse> create(@Valid @RequestBody RoomTypeCreateRequest request) {
        return ResponseEntity.ok(mapper.toRoomTypeResponse(roomTypeService.create(request)));
    }
}

