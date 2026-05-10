package com.hotel.backend.user.dto;

import java.util.Set;

public record UserProfileResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        String phone,
        Set<String> roles
) {
}
