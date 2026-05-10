package com.hotel.backend.stay.controller;

import com.hotel.backend.stay.dto.CheckInRequest;
import com.hotel.backend.stay.dto.StayResponse;
import com.hotel.backend.stay.service.StayService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/stays")
@RequiredArgsConstructor
public class StayController {

    private final StayService stayService;

    @GetMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<List<StayResponse>> list() {
        return ResponseEntity.ok(stayService.list());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<StayResponse> get(@PathVariable Long id) {
        return ResponseEntity.ok(stayService.get(id));
    }

    @PostMapping("/check-in")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<StayResponse> checkIn(@Valid @RequestBody CheckInRequest request) {
        return ResponseEntity.ok(stayService.checkIn(request));
    }

    @PostMapping("/{id}/check-out")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<StayResponse> checkOut(@PathVariable Long id) {
        return ResponseEntity.ok(stayService.checkOut(id));
    }
}
