package com.hotel.backend.billing.repository;

import com.hotel.backend.billing.entity.Invoice;
import com.hotel.backend.billing.entity.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    long countByStatus(InvoiceStatus status);

    @Query("SELECT COALESCE(SUM(i.grandTotal), 0) FROM Invoice i WHERE i.status = :status")
    BigDecimal sumGrandTotalByStatus(@Param("status") InvoiceStatus status);

    boolean existsByStay_Id(Long stayId);

    Optional<Invoice> findByStay_Id(Long stayId);

    @Query("""
            SELECT DISTINCT i FROM Invoice i
            JOIN FETCH i.stay s
            JOIN FETCH s.customer
            ORDER BY i.id DESC
            """)
    List<Invoice> findAllWithStayAndCustomer();

    @Query("""
            SELECT i FROM Invoice i
            JOIN FETCH i.stay s
            JOIN FETCH s.customer
            JOIN FETCH s.booking b
            WHERE i.id = :id
            """)
    Optional<Invoice> findByIdWithStay(@Param("id") Long id);
}
