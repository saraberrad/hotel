package com.hotel.backend.billing.dto;

import java.math.BigDecimal;

public record InvoiceLineResponse(
        Long id,
        String label,
        int quantity,
        BigDecimal unitPrice,
        BigDecimal taxRate,
        BigDecimal lineTotal
) {
}
