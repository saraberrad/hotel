package com.hotel.backend.extra.dto;

import java.math.BigDecimal;

public record StayExtraResponse(
        Long id,
        Long stayId,
        Long extraItemId,
        String itemCode,
        String itemName,
        int quantity,
        BigDecimal unitPrice,
        BigDecimal taxRate,
        BigDecimal lineTotal
) {
}
