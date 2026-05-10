package com.hotel.backend.user.dto;

import com.hotel.backend.user.entity.RoleName;

import java.util.Set;

/**
 * Champs absents ou null = pas de modification.
 */
public record UserStaffPatchRequest(
        String firstName,
        String lastName,
        String phone,
        Boolean enabled,
        Set<RoleName> roles,
        String newPassword
) {
}
