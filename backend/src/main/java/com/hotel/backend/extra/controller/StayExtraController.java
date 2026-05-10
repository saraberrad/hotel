package com.hotel.backend.extra.controller;

import com.hotel.backend.extra.dto.StayExtraAddRequest;
import com.hotel.backend.extra.dto.StayExtraResponse;
import com.hotel.backend.extra.service.StayExtraService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/stays/{stayId}/extras")
@RequiredArgsConstructor
public class StayExtraController {

    private final StayExtraService stayExtraService;

    @GetMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<List<StayExtraResponse>> list(@PathVariable Long stayId) {
        return ResponseEntity.ok(stayExtraService.listForStay(stayId));
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<StayExtraResponse> add(
            @PathVariable Long stayId,
            @Valid @RequestBody StayExtraAddRequest request
    ) {
        return ResponseEntity.ok(stayExtraService.add(stayId, request));
    }

    @DeleteMapping("/{stayExtraId}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<Void> delete(@PathVariable Long stayId, @PathVariable Long stayExtraId) {
        stayExtraService.delete(stayId, stayExtraId);
        return ResponseEntity.noContent().build();
    }
}
