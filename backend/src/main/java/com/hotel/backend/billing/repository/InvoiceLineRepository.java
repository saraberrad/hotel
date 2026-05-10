package com.hotel.backend.billing.repository;

import com.hotel.backend.billing.entity.InvoiceLine;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InvoiceLineRepository extends JpaRepository<InvoiceLine, Long> {
    List<InvoiceLine> findByInvoice_IdOrderByIdAsc(Long invoiceId);
}
