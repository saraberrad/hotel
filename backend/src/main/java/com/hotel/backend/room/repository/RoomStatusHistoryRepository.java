package com.hotel.backend.room.repository;

import com.hotel.backend.room.entity.RoomStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RoomStatusHistoryRepository extends JpaRepository<RoomStatusHistory, Long> {
    List<RoomStatusHistory> findByRoomIdOrderByChangedAtDesc(Long roomId);

    @Query("SELECT h FROM RoomStatusHistory h LEFT JOIN FETCH h.changedByUser WHERE h.room.id = :roomId ORDER BY h.changedAt DESC")
    List<RoomStatusHistory> findByRoomIdWithActorOrderByChangedAtDesc(@Param("roomId") Long roomId);
}

