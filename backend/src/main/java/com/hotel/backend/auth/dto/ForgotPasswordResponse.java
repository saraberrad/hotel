package com.hotel.backend.auth.dto;

public record ForgotPasswordResponse(
        String message,
        /** Renseigné seulement si app.security.dev-expose-reset-token=true (MVP / debug). */
        String resetTokenDev
) {
}
