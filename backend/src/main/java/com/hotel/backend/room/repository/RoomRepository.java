package com.hotel.backend.room.repository;

import com.hotel.backend.room.entity.Room;
import com.hotel.backend.room.entity.RoomStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RoomRepository extends JpaRepository<Room, Long> {

    long countByStatus(RoomStatus status);

    Optional<Room> findByRoomNumber(String roomNumber);
    boolean existsByRoomNumber(String roomNumber);
    List<Room> findByStatus(RoomStatus status);

    @Query("SELECT DISTINCT r FROM Room r JOIN FETCH r.roomType")
    List<Room> findAllWithRoomType();

    @Query("SELECT DISTINCT r FROM Room r JOIN FETCH r.roomType WHERE r.status = :status")
    List<Room> findByStatusWithRoomType(@Param("status") RoomStatus status);

    @Query("SELECT r FROM Room r JOIN FETCH r.roomType WHERE r.id = :id")
    Optional<Room> findByIdWithRoomType(@Param("id") Long id);
}

