package com.hotel.backend.billing.dto;

import java.math.BigDecimal;

public record InvoiceSummaryResponse(
        Long id,
        String invoiceNumber,
        String status,
        BigDecimal grandTotal,
        Long stayId,
        String customerFirstName,
        String customerLastName
) {
}
