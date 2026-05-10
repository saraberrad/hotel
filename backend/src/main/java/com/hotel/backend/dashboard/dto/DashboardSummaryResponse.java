package com.hotel.backend.dashboard.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardSummaryResponse(
        long chambresTotal,
        long chambresDisponibles,
        long chambresOccupees,
        long chambresEnMenage,
        long chambresReservees,
        long chambresHorsService,
        long sejoursOuverts,
        long reservationsEnAttente,
        long reservationsConfirmees,
        long reservationsAnnulees,
        long facturesEnAttente,
        long facturesPayees,
        long tachesMenageAFaire,
        long tachesMenageEnCours,
        long clients,
        long articlesExtrasActifs,
        /** Taux basé sur chambres occupées / parc exploitable (total − hors service), en %. */
        double tauxOccupationPourcent,
        /** Somme des factures au statut PAYEE (revenus enregistrés). */
        BigDecimal revenusFacturesPayeesTotal,
        /** Top chambres par nombre de réservations (historique). */
        List<RoomDemandRow> topChambresParReservations
) {
}
