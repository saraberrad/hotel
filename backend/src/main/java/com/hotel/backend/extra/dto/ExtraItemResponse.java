package com.hotel.backend.extra.dto;

import java.math.BigDecimal;

public record ExtraItemResponse(
        Long id,
        String code,
        String name,
        String description,
        BigDecimal unitPrice,
        BigDecimal taxRate,
        boolean active
) {
}
