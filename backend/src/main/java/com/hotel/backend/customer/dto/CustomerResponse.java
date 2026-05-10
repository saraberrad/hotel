package com.hotel.backend.customer.dto;

public record CustomerResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        String phone,
        String addressLine,
        String city,
        String country,
        String identityDocument
) {
}
