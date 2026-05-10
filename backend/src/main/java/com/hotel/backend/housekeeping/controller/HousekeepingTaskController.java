package com.hotel.backend.housekeeping.controller;

import com.hotel.backend.housekeeping.dto.HousekeepingTaskResponse;
import com.hotel.backend.housekeeping.dto.HousekeepingTaskUpdateRequest;
import com.hotel.backend.housekeeping.service.HousekeepingTaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/housekeeping/tasks")
@RequiredArgsConstructor
public class HousekeepingTaskController {

    private final HousekeepingTaskService housekeepingTaskService;

    @GetMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION','ROLE_HOUSEKEEPING')")
    public ResponseEntity<List<HousekeepingTaskResponse>> list() {
        return ResponseEntity.ok(housekeepingTaskService.list());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION','ROLE_HOUSEKEEPING')")
    public ResponseEntity<HousekeepingTaskResponse> get(@PathVariable Long id) {
        return ResponseEntity.ok(housekeepingTaskService.get(id));
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION','ROLE_HOUSEKEEPING')")
    public ResponseEntity<HousekeepingTaskResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody HousekeepingTaskUpdateRequest request
    ) {
        return ResponseEntity.ok(housekeepingTaskService.update(id, request));
    }
}
