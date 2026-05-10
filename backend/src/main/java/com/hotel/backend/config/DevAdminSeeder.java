package com.hotel.backend.config;

import com.hotel.backend.user.entity.Role;
import com.hotel.backend.user.entity.RoleName;
import com.hotel.backend.user.entity.User;
import com.hotel.backend.user.repository.RoleRepository;
import com.hotel.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Set;

/**
 * Dev helper: creates an initial admin if enabled via env.
 * Disable in prod by not setting APP_SEED_ADMIN_ENABLED=true.
 */
@Component
@RequiredArgsConstructor
public class DevAdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.admin.enabled:false}")
    private boolean enabled;

    @Value("${app.seed.admin.email:}")
    private String email;

    @Value("${app.seed.admin.password:}")
    private String password;

    @Override
    public void run(String... args) {
        if (!enabled) return;
        if (email == null || email.isBlank()) return;
        if (password == null || password.isBlank()) return;

        if (userRepository.findByEmail(email).isPresent()) return;

        Role adminRole = roleRepository.findByName(RoleName.ROLE_ADMIN)
                .orElseThrow(() -> new IllegalStateException("ROLE_ADMIN not found in roles table"));

        User user = new User();
        user.setFirstName("Admin");
        user.setLastName("Hotel");
        user.setEmail(email);
        user.setPhone(null);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setEnabled(true);
        user.setRoles(Set.of(adminRole));

        userRepository.save(user);
    }
}

