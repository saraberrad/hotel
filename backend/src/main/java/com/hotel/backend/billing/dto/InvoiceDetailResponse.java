package com.hotel.backend.billing.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record InvoiceDetailResponse(
        Long id,
        String invoiceNumber,
        String status,
        BigDecimal subtotal,
        BigDecimal taxesTotal,
        BigDecimal discountTotal,
        BigDecimal grandTotal,
        BigDecimal totalPaid,
        BigDecimal balanceDue,
        LocalDateTime issuedAt,
        LocalDateTime dueAt,
        Long stayId,
        Long bookingId,
        String customerFirstName,
        String customerLastName,
        List<InvoiceLineResponse> lines,
        List<PaymentResponse> payments
) {
}
