package com.hotel.backend.room.service;

import com.hotel.backend.room.entity.RoomStatusHistory;
import com.hotel.backend.room.repository.RoomStatusHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RoomStatusHistoryService {

    private final RoomStatusHistoryRepository historyRepository;

    @Transactional(readOnly = true)
    public List<RoomStatusHistory> listByRoom(Long roomId) {
        return historyRepository.findByRoomIdWithActorOrderByChangedAtDesc(roomId);
    }
}

