package com.hotel.backend.user.service;

import com.hotel.backend.audit.service.AuditService;
import com.hotel.backend.common.security.CurrentUserService;
import com.hotel.backend.user.dto.UserStaffCreateRequest;
import com.hotel.backend.user.dto.UserStaffPatchRequest;
import com.hotel.backend.user.dto.UserStaffResponse;
import com.hotel.backend.user.entity.Role;
import com.hotel.backend.user.entity.RoleName;
import com.hotel.backend.user.entity.User;
import com.hotel.backend.user.repository.RoleRepository;
import com.hotel.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserStaffService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final CurrentUserService currentUserService;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public List<UserStaffResponse> list() {
        return userRepository.findAllByOrderByEmailAsc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public UserStaffResponse create(UserStaffCreateRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("Email deja utilise.");
        }
        User user = new User();
        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setEmail(email);
        user.setPhone(request.phone() == null || request.phone().isBlank() ? null : request.phone().trim());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setEnabled(true);
        user.setRoles(resolveRoles(request.roles()));
        userRepository.save(user);
        auditService.record("USER_STAFF_CREATE", "USER", String.valueOf(user.getId()), "email=" + email);
        return toResponse(userRepository.findByEmail(email).orElseThrow());
    }

    @Transactional
    public UserStaffResponse patch(Long id, UserStaffPatchRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable."));
        User current = currentUserService.getCurrentUser().orElse(null);
        Long currentId = current == null ? null : current.getId();

        if (request.firstName() != null && !request.firstName().isBlank()) {
            user.setFirstName(request.firstName().trim());
        }
        if (request.lastName() != null && !request.lastName().isBlank()) {
            user.setLastName(request.lastName().trim());
        }
        if (request.phone() != null) {
            user.setPhone(request.phone().isBlank() ? null : request.phone().trim());
        }
        if (request.enabled() != null) {
            user.setEnabled(request.enabled());
        }
        if (request.roles() != null) {
            if (request.roles().isEmpty()) {
                throw new IllegalArgumentException("Au moins un role requis pour mettre a jour les roles.");
            }
            if (Boolean.TRUE.equals(wouldRemoveLastAdmin(user, request.roles()))) {
                throw new IllegalArgumentException("Impossible de retirer le dernier administrateur.");
            }
            if (currentId != null && currentId.equals(id) && !request.roles().contains(RoleName.ROLE_ADMIN)) {
                throw new IllegalArgumentException("Tu ne peux pas retirer ton propre role ADMIN.");
            }
            user.setRoles(resolveRoles(request.roles()));
        }
        if (request.newPassword() != null && !request.newPassword().isBlank()) {
            if (request.newPassword().length() < 6) {
                throw new IllegalArgumentException("Mot de passe trop court (min 6).");
            }
            user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        }

        userRepository.save(user);
        User reloaded = userRepository.findById(id).orElseThrow();
        auditService.record("USER_STAFF_UPDATE", "USER", String.valueOf(id), "email=" + reloaded.getEmail());
        return toResponse(reloaded);
    }

    private boolean wouldRemoveLastAdmin(User user, Set<RoleName> newRoles) {
        boolean wasAdmin = user.getRoles().stream().anyMatch(r -> r.getName() == RoleName.ROLE_ADMIN);
        boolean stillAdmin = newRoles.contains(RoleName.ROLE_ADMIN);
        if (wasAdmin && !stillAdmin) {
            long adminCount = userRepository.findAllByOrderByEmailAsc().stream()
                    .filter(u -> u.getRoles().stream().anyMatch(r -> r.getName() == RoleName.ROLE_ADMIN))
                    .count();
            return adminCount <= 1;
        }
        return false;
    }

    private Set<Role> resolveRoles(Set<RoleName> names) {
        Set<Role> set = new HashSet<>();
        for (RoleName name : names) {
            Role r = roleRepository.findByName(name)
                    .orElseThrow(() -> new IllegalArgumentException("Role inconnu: " + name));
            set.add(r);
        }
        return set;
    }

    private UserStaffResponse toResponse(User u) {
        Set<String> roleNames = u.getRoles().stream()
                .map(r -> r.getName().name())
                .collect(Collectors.toCollection(HashSet::new));
        return new UserStaffResponse(
                u.getId(),
                u.getFirstName(),
                u.getLastName(),
                u.getEmail(),
                u.getPhone(),
                u.isEnabled(),
                roleNames
        );
    }
}
