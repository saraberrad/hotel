package com.hotel.backend.room.service;

import com.hotel.backend.common.security.CurrentUserService;
import com.hotel.backend.room.dto.RoomCreateRequest;
import com.hotel.backend.room.dto.RoomResponse;
import com.hotel.backend.room.dto.RoomStatusUpdateRequest;
import com.hotel.backend.room.dto.RoomUpdateRequest;
import com.hotel.backend.room.entity.Room;
import com.hotel.backend.room.entity.RoomStatus;
import com.hotel.backend.room.entity.RoomStatusHistory;
import com.hotel.backend.room.entity.RoomType;
import com.hotel.backend.room.mapper.RoomMapper;
import com.hotel.backend.room.repository.RoomRepository;
import com.hotel.backend.room.repository.RoomStatusHistoryRepository;
import com.hotel.backend.room.repository.RoomTypeRepository;
import com.hotel.backend.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class RoomService {

    private final RoomRepository roomRepository;
    private final RoomTypeRepository roomTypeRepository;
    private final RoomStatusHistoryRepository historyRepository;
    private final CurrentUserService currentUserService;
    private final RoomMapper roomMapper;

    @Transactional(readOnly = true)
    public List<RoomResponse> list(Optional<RoomStatus> status) {
        List<Room> rooms = status
                .map(roomRepository::findByStatusWithRoomType)
                .orElseGet(roomRepository::findAllWithRoomType);
        return rooms.stream().map(roomMapper::toRoomResponse).toList();
    }

    @Transactional
    public RoomResponse create(RoomCreateRequest request) {
        if (roomRepository.existsByRoomNumber(request.roomNumber())) {
            throw new IllegalArgumentException("Room number already exists");
        }

        RoomType type = roomTypeRepository.findById(request.roomTypeId())
                .orElseThrow(() -> new IllegalArgumentException("Room type not found"));

        Room room = new Room();
        room.setRoomNumber(request.roomNumber().trim());
        room.setRoomType(type);
        room.setCapacity(request.capacity());
        room.setFloorNumber(request.floorNumber());
        room.setDescription(request.description());
        room.setStatus(RoomStatus.DISPONIBLE);
        Room saved = roomRepository.save(room);

        createHistory(saved, null, saved.getStatus(), "Initial status");
        return roomMapper.toRoomResponse(saved);
    }

    @Transactional
    public RoomResponse update(Long id, RoomUpdateRequest request) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Room not found"));
        RoomType type = roomTypeRepository.findById(request.roomTypeId())
                .orElseThrow(() -> new IllegalArgumentException("Room type not found"));

        room.setRoomType(type);
        room.setCapacity(request.capacity());
        room.setFloorNumber(request.floorNumber());
        room.setDescription(request.description());
        Room saved = roomRepository.save(room);
        return roomMapper.toRoomResponse(saved);
    }

    @Transactional
    public RoomResponse updateStatus(Long id, RoomStatusUpdateRequest request) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Room not found"));

        RoomStatus oldStatus = room.getStatus();
        RoomStatus newStatus = request.status();
        if (newStatus != oldStatus) {
            room.setStatus(newStatus);
            roomRepository.save(room);
            createHistory(room, oldStatus, newStatus, request.note());
        }
        Room loaded = roomRepository.findByIdWithRoomType(id)
                .orElseThrow(() -> new IllegalArgumentException("Room not found"));
        return roomMapper.toRoomResponse(loaded);
    }

    private void createHistory(Room room, RoomStatus oldStatus, RoomStatus newStatus, String note) {
        RoomStatusHistory history = new RoomStatusHistory();
        history.setRoom(room);
        history.setOldStatus(oldStatus);
        history.setNewStatus(newStatus);
        history.setNote(note);
        history.setChangedAt(Instant.now());
        User actor = currentUserService.getCurrentUser().orElse(null);
        history.setChangedByUser(actor);
        historyRepository.save(history);
    }
}

