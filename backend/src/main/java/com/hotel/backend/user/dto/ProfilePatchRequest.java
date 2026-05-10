package com.hotel.backend.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

/**
 * Tous les champs sont optionnels ; au moins un doit être présent (contrôle côté service).
 */
public record ProfilePatchRequest(
        @Size(max = 100) String firstName,
        @Size(max = 100) String lastName,
        @Email @Size(max = 150) String email,
        @Size(max = 30) String phone
) {
}
