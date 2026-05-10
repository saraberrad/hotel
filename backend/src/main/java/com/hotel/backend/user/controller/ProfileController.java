package com.hotel.backend.user.controller;

import com.hotel.backend.user.dto.ProfilePatchRequest;
import com.hotel.backend.user.dto.UserProfileResponse;
import com.hotel.backend.user.service.UserProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/me")
@RequiredArgsConstructor
public class ProfileController {

    private final UserProfileService userProfileService;

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<UserProfileResponse> getMe() {
        return ResponseEntity.ok(userProfileService.getMe());
    }

    @PatchMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<UserProfileResponse> patchMe(@Valid @RequestBody ProfilePatchRequest request) {
        return ResponseEntity.ok(userProfileService.patchMe(request));
    }
}
