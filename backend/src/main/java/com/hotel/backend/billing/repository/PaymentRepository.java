package com.hotel.backend.billing.repository;

import com.hotel.backend.billing.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    @Query("""
            SELECT p FROM Payment p
            LEFT JOIN FETCH p.createdBy
            WHERE p.invoice.id = :invoiceId
            ORDER BY p.paidAt ASC
            """)
    List<Payment> findByInvoiceIdWithActorOrderByPaidAtAsc(@Param("invoiceId") Long invoiceId);
}
