package com.hotel.backend.billing.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentResponse(
        Long id,
        BigDecimal amount,
        String paymentMethod,
        String paymentReference,
        LocalDateTime paidAt,
        String note,
        String createdByEmail
) {
}
