package com.hotel.backend.stay.repository;

import com.hotel.backend.stay.entity.Stay;
import com.hotel.backend.stay.entity.StayStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StayRepository extends JpaRepository<Stay, Long> {

    long countByStatus(StayStatus status);

    boolean existsByBooking_Id(Long bookingId);

    boolean existsByRoom_IdAndStatus(Long roomId, StayStatus status);

    Optional<Stay> findByBooking_Id(Long bookingId);

    @Query("""
            SELECT s FROM Stay s
            JOIN FETCH s.booking b
            JOIN FETCH b.customer
            JOIN FETCH b.room r
            JOIN FETCH r.roomType
            WHERE s.id = :id
            """)
    Optional<Stay> findByIdWithDetails(@Param("id") Long id);

    @Query("""
            SELECT DISTINCT s FROM Stay s
            JOIN FETCH s.booking b
            JOIN FETCH b.customer
            JOIN FETCH b.room r
            JOIN FETCH r.roomType
            ORDER BY s.id DESC
            """)
    List<Stay> findAllWithDetails();

    @Query("""
            SELECT s FROM Stay s
            JOIN FETCH s.booking b
            JOIN FETCH b.room r
            JOIN FETCH r.roomType
            JOIN FETCH s.customer c
            WHERE c.id = :customerId
            ORDER BY s.id DESC
            """)
    List<Stay> findActivityForCustomer(@Param("customerId") Long customerId);
}
