package com.hotel.backend.billing.controller;

import com.hotel.backend.billing.dto.InvoiceDetailResponse;
import com.hotel.backend.billing.dto.InvoiceSummaryResponse;
import com.hotel.backend.billing.dto.PaymentCreateRequest;
import com.hotel.backend.billing.service.InvoiceService;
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
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    @GetMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<List<InvoiceSummaryResponse>> list() {
        return ResponseEntity.ok(invoiceService.list());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<InvoiceDetailResponse> get(@PathVariable Long id) {
        return ResponseEntity.ok(invoiceService.get(id));
    }

    @PostMapping("/from-stay/{stayId}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<InvoiceDetailResponse> generateFromStay(@PathVariable Long stayId) {
        return ResponseEntity.ok(invoiceService.generateForStay(stayId));
    }

    @PostMapping("/{id}/payments")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION')")
    public ResponseEntity<InvoiceDetailResponse> addPayment(
            @PathVariable Long id,
            @Valid @RequestBody PaymentCreateRequest request
    ) {
        return ResponseEntity.ok(invoiceService.recordPayment(id, request));
    }
}
