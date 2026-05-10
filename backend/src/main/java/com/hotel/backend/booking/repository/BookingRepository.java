package com.hotel.backend.booking.repository;

import com.hotel.backend.booking.entity.Booking;
import com.hotel.backend.booking.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    long countByStatus(BookingStatus status);

    List<Booking> findByCustomer_IdOrderByCheckInDateDesc(Long customerId);

    @Query("""
            SELECT DISTINCT b FROM Booking b
            JOIN FETCH b.customer
            LEFT JOIN FETCH b.room
            WHERE b.checkInDate >= :from AND b.checkInDate <= :to
            AND b.status IN (
                com.hotel.backend.booking.entity.BookingStatus.EN_ATTENTE,
                com.hotel.backend.booking.entity.BookingStatus.CONFIRMEE
            )
            ORDER BY b.checkInDate ASC, b.id ASC
            """)
    List<Booking> findForReceptionPlanning(@Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query(value = """
            SELECT r.room_number, COUNT(b.id) FROM bookings b
            INNER JOIN rooms r ON r.id = b.room_id
            GROUP BY r.id, r.room_number
            ORDER BY COUNT(b.id) DESC
            LIMIT 3
            """, nativeQuery = true)
    List<Object[]> findTopRoomsByBookingCount();

    @Query("""
            SELECT COUNT(b) FROM Booking b
            WHERE b.room.id = :roomId
            AND b.status IN :blockingStatuses
            AND (:excludeId IS NULL OR b.id <> :excludeId)
            AND b.checkInDate < :checkOut
            AND :checkIn < b.checkOutDate
            """)
    long countOverlapping(
            @Param("roomId") Long roomId,
            @Param("checkIn") LocalDate checkIn,
            @Param("checkOut") LocalDate checkOut,
            @Param("excludeId") Long excludeBookingId,
            @Param("blockingStatuses") List<BookingStatus> blockingStatuses
    );

    @Query("""
            SELECT b FROM Booking b
            JOIN FETCH b.customer
            LEFT JOIN FETCH b.room
            LEFT JOIN FETCH b.createdBy
            WHERE b.id = :id
            """)
    Optional<Booking> findByIdWithDetails(@Param("id") Long id);

    @Query("""
            SELECT DISTINCT b FROM Booking b
            JOIN FETCH b.customer
            LEFT JOIN FETCH b.room
            LEFT JOIN FETCH b.createdBy
            ORDER BY b.checkInDate ASC
            """)
    List<Booking> findAllWithDetails();

    @Query("""
            SELECT DISTINCT b FROM Booking b
            JOIN FETCH b.customer
            LEFT JOIN FETCH b.room
            LEFT JOIN FETCH b.createdBy
            WHERE b.status = :status
            ORDER BY b.checkInDate ASC
            """)
    List<Booking> findAllWithDetailsByStatus(@Param("status") BookingStatus status);
}
