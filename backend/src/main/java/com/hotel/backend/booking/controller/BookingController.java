package com.hotel.backend.booking.controller;

import com.hotel.backend.booking.dto.AvailabilityResponse;
import com.hotel.backend.booking.dto.BookingCreateRequest;
import com.hotel.backend.booking.dto.BookingResponse;
import com.hotel.backend.booking.dto.BookingStatusPatchRequest;
import com.hotel.backend.booking.dto.BookingUpdateRequest;
import com.hotel.backend.booking.entity.BookingStatus;
import com.hotel.backend.booking.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @GetMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<List<BookingResponse>> list(@RequestParam(required = false) BookingStatus status) {
        return ResponseEntity.ok(bookingService.list(Optional.ofNullable(status)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<BookingResponse> get(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.get(id));
    }

    @GetMapping("/availability")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<AvailabilityResponse> availability(
            @RequestParam Long roomId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkInDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOutDate,
            @RequestParam(required = false) Long excludeBookingId
    ) {
        return ResponseEntity.ok(bookingService.checkAvailability(roomId, checkInDate, checkOutDate, excludeBookingId));
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<BookingResponse> create(@Valid @RequestBody BookingCreateRequest request) {
        return ResponseEntity.ok(bookingService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<BookingResponse> update(@PathVariable Long id, @Valid @RequestBody BookingUpdateRequest request) {
        return ResponseEntity.ok(bookingService.update(id, request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<BookingResponse> updateStatus(@PathVariable Long id, @Valid @RequestBody BookingStatusPatchRequest request) {
        return ResponseEntity.ok(bookingService.updateStatus(id, request));
    }
}
