package com.hotel.backend.auth.service;

import com.hotel.backend.audit.service.AuditService;
import com.hotel.backend.auth.dto.AuthResponse;
import com.hotel.backend.auth.dto.LoginRequest;
import com.hotel.backend.security.JwtService;
import com.hotel.backend.user.entity.User;
import com.hotel.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final AuditService auditService;

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        User actor = userRepository.findByEmail(userDetails.getUsername()).orElse(null);
        auditService.record(actor, "AUTH_LOGIN", "USER", userDetails.getUsername(), "Connexion reussie");

        String token = jwtService.generateToken(userDetails);
        Set<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toSet());

        return new AuthResponse(
                token,
                "Bearer",
                null,
                userDetails.getUsername(),
                roles
        );
    }
}

