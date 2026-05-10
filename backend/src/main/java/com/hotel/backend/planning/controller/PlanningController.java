package com.hotel.backend.planning.controller;

import com.hotel.backend.booking.dto.BookingResponse;
import com.hotel.backend.booking.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/planning")
@RequiredArgsConstructor
public class PlanningController {

    private final BookingService bookingService;

    /**
     * Arrivées prévues sur une plage (réservations non annulées).
     * Si {@code from}/{@code to} absents : du jour −7 au jour +60.
     */
    @GetMapping("/reception")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<List<BookingResponse>> receptionPlanning(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        LocalDate f = from != null ? from : LocalDate.now().minusDays(7);
        LocalDate t = to != null ? to : LocalDate.now().plusDays(60);
        if (to != null && from != null && t.isBefore(f)) {
            throw new IllegalArgumentException("La date de fin doit être après le début.");
        }
        return ResponseEntity.ok(bookingService.listPlanning(f, t));
    }
}
