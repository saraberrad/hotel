package com.hotel.backend.extra.controller;

import com.hotel.backend.extra.dto.ExtraItemCreateRequest;
import com.hotel.backend.extra.dto.ExtraItemResponse;
import com.hotel.backend.extra.service.ExtraItemService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/extra-items")
@RequiredArgsConstructor
public class ExtraItemController {

    private final ExtraItemService extraItemService;

    @GetMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<List<ExtraItemResponse>> listActive() {
        return ResponseEntity.ok(extraItemService.listActive());
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER')")
    public ResponseEntity<ExtraItemResponse> create(@Valid @RequestBody ExtraItemCreateRequest request) {
        return ResponseEntity.ok(extraItemService.create(request));
    }
}
