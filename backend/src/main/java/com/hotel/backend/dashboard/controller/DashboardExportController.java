package com.hotel.backend.dashboard.controller;

import com.hotel.backend.dashboard.dto.DashboardSummaryResponse;
import com.hotel.backend.dashboard.dto.RoomDemandRow;
import com.hotel.backend.dashboard.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardExportController {

    private final DashboardService dashboardService;

    @GetMapping(value = "/export.csv", produces = "text/csv;charset=UTF-8")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER')")
    public ResponseEntity<byte[]> exportCsv() {
        DashboardSummaryResponse s = dashboardService.summary();
        StringBuilder sb = new StringBuilder();
        sb.append("indicateur;valeur\n");
        sb.append("chambres_total;").append(s.chambresTotal()).append('\n');
        sb.append("chambres_occupees;").append(s.chambresOccupees()).append('\n');
        sb.append("taux_occupation_pct;").append(s.tauxOccupationPourcent()).append('\n');
        sb.append("reservations_en_attente;").append(s.reservationsEnAttente()).append('\n');
        sb.append("reservations_confirmees;").append(s.reservationsConfirmees()).append('\n');
        sb.append("reservations_annulees;").append(s.reservationsAnnulees()).append('\n');
        sb.append("revenus_factures_payees;").append(s.revenusFacturesPayeesTotal()).append('\n');
        sb.append("clients;").append(s.clients()).append('\n');
        int i = 1;
        for (RoomDemandRow r : s.topChambresParReservations()) {
            sb.append("top_chambre_").append(i++).append(';').append(r.roomNumber())
                    .append(" (").append(r.reservationCount()).append(" réservations)\n");
        }
        byte[] body = sb.toString().getBytes(StandardCharsets.UTF_8);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(new MediaType("text", "csv", StandardCharsets.UTF_8));
        headers.setContentDisposition(ContentDisposition.attachment().filename("dashboard-hotel.csv").build());
        return ResponseEntity.ok().headers(headers).body(body);
    }
}
