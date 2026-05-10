package com.hotel.backend.auth.service;

import com.hotel.backend.audit.service.AuditService;
import com.hotel.backend.auth.dto.ForgotPasswordRequest;
import com.hotel.backend.auth.dto.ForgotPasswordResponse;
import com.hotel.backend.auth.dto.ResetPasswordRequest;
import com.hotel.backend.security.JwtService;
import com.hotel.backend.user.entity.User;
import com.hotel.backend.user.repository.UserRepository;
import io.jsonwebtoken.JwtException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class PasswordResetService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;

    @Value("${app.security.dev-expose-reset-token:false}")
    private boolean devExposeResetToken;

    private static final String MSG_GENERIC =
            "Si un compte existe pour cet email, tu peux réinitialiser ton mot de passe avec le lien reçu.";

    @Transactional(readOnly = true)
    public ForgotPasswordResponse requestReset(ForgotPasswordRequest request) {
        String normalized = request.email().trim().toLowerCase();
        String tokenForDev = null;
        var opt = userRepository.findByEmail(normalized);
        if (opt.isPresent()) {
            tokenForDev = jwtService.generatePasswordResetToken(normalized);
            log.debug("Demande reinitialisation mot de passe pour {}", normalized);
            auditService.record("AUTH_PASSWORD_RESET_REQUEST", "USER", normalized, "token issued");
        }
        return new ForgotPasswordResponse(
                MSG_GENERIC,
                devExposeResetToken ? tokenForDev : null
        );
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        String email;
        try {
            email = jwtService.parsePasswordResetToken(request.token());
        } catch (JwtException e) {
            throw new IllegalArgumentException("Lien de reinitialisation invalide ou expire.");
        }
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable."));
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        auditService.record("AUTH_PASSWORD_RESET_COMPLETE", "USER", String.valueOf(user.getId()), "email=" + email);
    }
}
