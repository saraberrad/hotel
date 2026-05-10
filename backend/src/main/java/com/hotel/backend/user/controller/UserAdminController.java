package com.hotel.backend.user.controller;

import com.hotel.backend.user.dto.UserStaffCreateRequest;
import com.hotel.backend.user.dto.UserStaffPatchRequest;
import com.hotel.backend.user.dto.UserStaffResponse;
import com.hotel.backend.user.service.UserStaffService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class UserAdminController {

    private final UserStaffService userStaffService;

    @GetMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<UserStaffResponse>> list() {
        return ResponseEntity.ok(userStaffService.list());
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<UserStaffResponse> create(@Valid @RequestBody UserStaffCreateRequest request) {
        return ResponseEntity.ok(userStaffService.create(request));
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<UserStaffResponse> patch(
            @PathVariable Long id,
            @Valid @RequestBody UserStaffPatchRequest request
    ) {
        return ResponseEntity.ok(userStaffService.patch(id, request));
    }
}
