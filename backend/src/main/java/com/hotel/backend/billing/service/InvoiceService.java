package com.hotel.backend.billing.service;

import com.hotel.backend.billing.dto.InvoiceDetailResponse;
import com.hotel.backend.billing.dto.InvoiceLineResponse;
import com.hotel.backend.billing.dto.InvoiceSummaryResponse;
import com.hotel.backend.billing.dto.PaymentCreateRequest;
import com.hotel.backend.billing.dto.PaymentResponse;
import com.hotel.backend.billing.entity.Invoice;
import com.hotel.backend.billing.entity.InvoiceLine;
import com.hotel.backend.billing.entity.InvoiceStatus;
import com.hotel.backend.billing.entity.Payment;
import com.hotel.backend.billing.repository.InvoiceLineRepository;
import com.hotel.backend.billing.repository.InvoiceRepository;
import com.hotel.backend.billing.repository.PaymentRepository;
import com.hotel.backend.audit.service.AuditService;
import com.hotel.backend.common.security.CurrentUserService;
import com.hotel.backend.extra.ExtraLineTotals;
import com.hotel.backend.extra.entity.StayExtra;
import com.hotel.backend.extra.service.StayExtraService;
import com.hotel.backend.stay.entity.Stay;
import com.hotel.backend.stay.entity.StayStatus;
import com.hotel.backend.stay.repository.StayRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final InvoiceLineRepository invoiceLineRepository;
    private final PaymentRepository paymentRepository;
    private final StayRepository stayRepository;
    private final StayExtraService stayExtraService;
    private final AuditService auditService;
    private final CurrentUserService currentUserService;

    @Transactional(readOnly = true)
    public List<InvoiceSummaryResponse> list() {
        return invoiceRepository.findAllWithStayAndCustomer().stream()
                .map(this::toSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public InvoiceDetailResponse get(Long id) {
        Invoice invoice = invoiceRepository.findByIdWithStay(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Facture introuvable (verifier l ID dans la liste apres creation)."));
        return buildDetail(invoice);
    }

    @Transactional
    public InvoiceDetailResponse generateForStay(Long stayId) {
        Stay stay = stayRepository.findByIdWithDetails(stayId)
                .orElseThrow(() -> new IllegalArgumentException("Sejour introuvable."));
        if (stay.getStatus() != StayStatus.CLOTURE) {
            throw new IllegalArgumentException(
                    "La facture ne peut etre creee que pour un sejour cloture (statut CLOTURE). Faire le check-out avant.");
        }
        if (invoiceRepository.existsByStay_Id(stayId)) {
            throw new IllegalArgumentException("Une facture existe deja pour ce sejour.");
        }
        BigDecimal grandTotal = stay.getTotalAmount();
        if (grandTotal == null || grandTotal.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Montant du sejour invalide.");
        }

        BigDecimal extrasSum = stayExtraService.sumForStay(stayId);
        BigDecimal roomPart = grandTotal.subtract(extrasSum).setScale(2, RoundingMode.HALF_UP);
        if (roomPart.compareTo(BigDecimal.ZERO) < 0) {
            roomPart = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        Invoice invoice = new Invoice();
        invoice.setStay(stay);
        invoice.setInvoiceNumber(generateInvoiceNumber(stayId));
        invoice.setStatus(InvoiceStatus.EN_ATTENTE);
        invoice.setSubtotal(grandTotal);
        invoice.setTaxesTotal(BigDecimal.ZERO.setScale(2));
        invoice.setDiscountTotal(BigDecimal.ZERO.setScale(2));
        invoice.setGrandTotal(grandTotal);
        invoice.setIssuedAt(LocalDateTime.now());
        invoiceRepository.save(invoice);

        InvoiceLine stayLine = new InvoiceLine();
        stayLine.setInvoice(invoice);
        stayLine.setLabel("Hebergement - sejour " + stayId);
        stayLine.setQuantity(1);
        stayLine.setUnitPrice(roomPart);
        stayLine.setTaxRate(BigDecimal.ZERO.setScale(2));
        stayLine.setLineTotal(roomPart);
        invoiceLineRepository.save(stayLine);

        for (StayExtra se : stayExtraService.listEntitiesForStay(stayId)) {
            InvoiceLine il = new InvoiceLine();
            il.setInvoice(invoice);
            il.setLabel(se.getExtraItem().getName());
            il.setQuantity(se.getQuantity());
            il.setUnitPrice(se.getUnitPrice());
            il.setTaxRate(se.getTaxRate());
            il.setLineTotal(ExtraLineTotals.lineTotal(se));
            invoiceLineRepository.save(il);
        }

        return get(invoice.getId());
    }

    @Transactional
    public InvoiceDetailResponse recordPayment(Long invoiceId, PaymentCreateRequest request) {
        Invoice inv = invoiceRepository.findByIdWithStay(invoiceId).orElseThrow(
                () -> new IllegalArgumentException(
                        "Facture introuvable : ID inconnu. Utiliser l ID facture (liste), pas l ID sejour."));
        if (inv.getStatus() == InvoiceStatus.ANNULEE) {
            throw new IllegalArgumentException("Impossible de payer une facture annulee.");
        }
        if (inv.getStatus() == InvoiceStatus.PAYEE) {
            throw new IllegalArgumentException("Cette facture est deja entierement payee.");
        }

        BigDecimal alreadyPaid = sumPaid(invoiceId);
        BigDecimal balance = inv.getGrandTotal().subtract(alreadyPaid);
        if (request.amount().compareTo(balance) > 0) {
            throw new IllegalArgumentException("Montant trop eleve. Reste du : " + balance);
        }

        Payment payment = new Payment();
        payment.setInvoice(inv);
        payment.setAmount(request.amount());
        payment.setPaymentMethod(request.paymentMethod().trim());
        payment.setPaymentReference(request.paymentReference());
        payment.setPaidAt(LocalDateTime.now());
        payment.setNote(request.note());
        payment.setCreatedBy(currentUserService.getCurrentUser().orElse(null));
        paymentRepository.save(payment);

        BigDecimal newPaid = alreadyPaid.add(request.amount());
        if (newPaid.compareTo(inv.getGrandTotal()) >= 0) {
            inv.setStatus(InvoiceStatus.PAYEE);
            invoiceRepository.save(inv);
        }

        auditService.record(
                "INVOICE_PAYMENT",
                "INVOICE",
                String.valueOf(invoiceId),
                "amount=" + request.amount() + ",method=" + request.paymentMethod());

        return get(invoiceId);
    }

    private BigDecimal sumPaid(Long invoiceId) {
        return paymentRepository.findByInvoiceIdWithActorOrderByPaidAtAsc(invoiceId).stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private InvoiceDetailResponse buildDetail(Invoice invoice) {
        Long id = invoice.getId();
        List<InvoiceLine> lines = invoiceLineRepository.findByInvoice_IdOrderByIdAsc(id);
        List<Payment> payments = paymentRepository.findByInvoiceIdWithActorOrderByPaidAtAsc(id);
        BigDecimal totalPaid = payments.stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal balance = invoice.getGrandTotal().subtract(totalPaid);
        if (balance.compareTo(BigDecimal.ZERO) < 0) {
            balance = BigDecimal.ZERO;
        }

        Stay stay = invoice.getStay();
        return new InvoiceDetailResponse(
                invoice.getId(),
                invoice.getInvoiceNumber(),
                invoice.getStatus().name(),
                invoice.getSubtotal(),
                invoice.getTaxesTotal(),
                invoice.getDiscountTotal(),
                invoice.getGrandTotal(),
                totalPaid,
                balance,
                invoice.getIssuedAt(),
                invoice.getDueAt(),
                stay.getId(),
                stay.getBooking().getId(),
                stay.getCustomer().getFirstName(),
                stay.getCustomer().getLastName(),
                lines.stream().map(l -> new InvoiceLineResponse(
                        l.getId(),
                        l.getLabel(),
                        l.getQuantity(),
                        l.getUnitPrice(),
                        l.getTaxRate(),
                        l.getLineTotal()
                )).toList(),
                payments.stream().map(p -> new PaymentResponse(
                        p.getId(),
                        p.getAmount(),
                        p.getPaymentMethod(),
                        p.getPaymentReference(),
                        p.getPaidAt(),
                        p.getNote(),
                        p.getCreatedBy() == null ? null : p.getCreatedBy().getEmail()
                )).toList()
        );
    }

    private InvoiceSummaryResponse toSummary(Invoice invoice) {
        Stay stay = invoice.getStay();
        return new InvoiceSummaryResponse(
                invoice.getId(),
                invoice.getInvoiceNumber(),
                invoice.getStatus().name(),
                invoice.getGrandTotal(),
                stay.getId(),
                stay.getCustomer().getFirstName(),
                stay.getCustomer().getLastName()
        );
    }

    private static String generateInvoiceNumber(Long stayId) {
        return "INV-" + stayId + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
    }
}
