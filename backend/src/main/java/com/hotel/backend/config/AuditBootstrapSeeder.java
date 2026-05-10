package com.hotel.backend.config;

import com.hotel.backend.audit.repository.AuditLogRepository;
import com.hotel.backend.audit.service.AuditService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

/**
 * Si la table audit_logs est encore vide, crée une ligne d’information (sinon l’écran reste vide
 * tant qu’aucune connexion / résa / facture n’a été faite avec ce module actif).
 */
@Component
@Order(Ordered.LOWEST_PRECEDENCE)
@RequiredArgsConstructor
public class AuditBootstrapSeeder implements CommandLineRunner {

    private final AuditLogRepository auditLogRepository;
    private final AuditService auditService;

    @Value("${app.seed.audit-bootstrap.enabled:true}")
    private boolean enabled;

    @Override
    public void run(String... args) {
        if (!enabled) {
            return;
        }
        if (auditLogRepository.count() > 0) {
            return;
        }
        auditService.record(
                null,
                "SYSTEM_READY",
                "AUDIT",
                null,
                "Journal pret. Les prochaines actions (connexion, reservations, sejours, factures) seront tracees ici."
        );
    }
}
