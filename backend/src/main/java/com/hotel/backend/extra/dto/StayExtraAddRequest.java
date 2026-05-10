package com.hotel.backend.extra.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record StayExtraAddRequest(
        @NotNull Long extraItemId,
        @NotNull @Min(1) Integer quantity
) {
}
