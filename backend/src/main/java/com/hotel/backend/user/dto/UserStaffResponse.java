package com.hotel.backend.user.dto;

import java.util.Set;

public record UserStaffResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        String phone,
        boolean enabled,
        Set<String> roles
) {
}
