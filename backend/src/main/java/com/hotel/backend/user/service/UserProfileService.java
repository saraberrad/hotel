package com.hotel.backend.user.service;

import com.hotel.backend.common.security.CurrentUserService;
import com.hotel.backend.user.dto.ProfilePatchRequest;
import com.hotel.backend.user.dto.UserProfileResponse;
import com.hotel.backend.user.entity.User;
import com.hotel.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserProfileService {

    private final UserRepository userRepository;
    private final CurrentUserService currentUserService;

    @Transactional(readOnly = true)
    public UserProfileResponse getMe() {
        User u = currentUserService.getCurrentUser()
                .orElseThrow(() -> new IllegalArgumentException("Non authentifie."));
        return toResponse(u);
    }

    @Transactional
    public UserProfileResponse patchMe(ProfilePatchRequest req) {
        User u = currentUserService.getCurrentUser()
                .orElseThrow(() -> new IllegalArgumentException("Non authentifie."));
        boolean any = false;
        if (req.firstName() != null && !req.firstName().isBlank()) {
            u.setFirstName(req.firstName().trim());
            any = true;
        }
        if (req.lastName() != null && !req.lastName().isBlank()) {
            u.setLastName(req.lastName().trim());
            any = true;
        }
        if (req.phone() != null) {
            u.setPhone(req.phone().isBlank() ? null : req.phone().trim());
            any = true;
        }
        if (req.email() != null && !req.email().isBlank()) {
            String ne = req.email().trim().toLowerCase();
            if (!ne.equals(u.getEmail()) && userRepository.existsByEmailIgnoreCaseAndIdNot(ne, u.getId())) {
                throw new IllegalArgumentException("Cet email est deja utilise.");
            }
            u.setEmail(ne);
            any = true;
        }
        if (!any) {
            throw new IllegalArgumentException("Aucun champ a mettre a jour.");
        }
        return toResponse(userRepository.save(u));
    }

    private UserProfileResponse toResponse(User u) {
        var roles = u.getRoles().stream()
                .map(r -> r.getName().name())
                .collect(Collectors.toCollection(java.util.TreeSet::new));
        return new UserProfileResponse(
                u.getId(),
                u.getFirstName(),
                u.getLastName(),
                u.getEmail(),
                u.getPhone(),
                roles
        );
    }
}
