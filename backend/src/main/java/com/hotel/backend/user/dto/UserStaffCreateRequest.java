package com.hotel.backend.user.dto;

import com.hotel.backend.user.entity.RoleName;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.Set;

public record UserStaffCreateRequest(
        @NotBlank @Size(max = 100) String firstName,
        @NotBlank @Size(max = 100) String lastName,
        @Email @NotBlank @Size(max = 150) String email,
        @Size(max = 30) String phone,
        @NotBlank @Size(min = 6, max = 100) String password,
        @NotEmpty Set<RoleName> roles
) {
}
