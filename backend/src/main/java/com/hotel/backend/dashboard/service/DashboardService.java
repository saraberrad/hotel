package com.hotel.backend.dashboard.service;

import com.hotel.backend.booking.entity.BookingStatus;
import com.hotel.backend.booking.repository.BookingRepository;
import com.hotel.backend.billing.entity.InvoiceStatus;
import com.hotel.backend.billing.repository.InvoiceRepository;
import com.hotel.backend.customer.repository.CustomerRepository;
import com.hotel.backend.dashboard.dto.DashboardSummaryResponse;
import com.hotel.backend.dashboard.dto.RoomDemandRow;
import com.hotel.backend.extra.repository.ExtraItemRepository;
import com.hotel.backend.housekeeping.entity.HousekeepingTaskStatus;
import com.hotel.backend.housekeeping.repository.HousekeepingTaskRepository;
import com.hotel.backend.room.entity.RoomStatus;
import com.hotel.backend.room.repository.RoomRepository;
import com.hotel.backend.stay.entity.StayStatus;
import com.hotel.backend.stay.repository.StayRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final RoomRepository roomRepository;
    private final StayRepository stayRepository;
    private final BookingRepository bookingRepository;
    private final InvoiceRepository invoiceRepository;
    private final HousekeepingTaskRepository housekeepingTaskRepository;
    private final CustomerRepository customerRepository;
    private final ExtraItemRepository extraItemRepository;

    @Transactional(readOnly = true)
    public DashboardSummaryResponse summary() {
        long total = roomRepository.count();
        long hors = roomRepository.countByStatus(RoomStatus.HORS_SERVICE);
        long occupees = roomRepository.countByStatus(RoomStatus.OCCUPEE);
        long exploitable = total - hors;
        double taux = exploitable <= 0 ? 0.0 : (100.0 * occupees / exploitable);

        BigDecimal revenusPayes = invoiceRepository.sumGrandTotalByStatus(InvoiceStatus.PAYEE);

        List<RoomDemandRow> top = new ArrayList<>();
        for (Object[] row : bookingRepository.findTopRoomsByBookingCount()) {
            String num = row[0] != null ? row[0].toString() : "?";
            long cnt = row[1] == null ? 0 : ((Number) row[1]).longValue();
            top.add(new RoomDemandRow(num, cnt));
        }

        return new DashboardSummaryResponse(
                total,
                roomRepository.countByStatus(RoomStatus.DISPONIBLE),
                occupees,
                roomRepository.countByStatus(RoomStatus.EN_MENAGE),
                roomRepository.countByStatus(RoomStatus.RESERVEE),
                hors,
                stayRepository.countByStatus(StayStatus.OUVERT),
                bookingRepository.countByStatus(BookingStatus.EN_ATTENTE),
                bookingRepository.countByStatus(BookingStatus.CONFIRMEE),
                bookingRepository.countByStatus(BookingStatus.ANNULEE),
                invoiceRepository.countByStatus(InvoiceStatus.EN_ATTENTE),
                invoiceRepository.countByStatus(InvoiceStatus.PAYEE),
                housekeepingTaskRepository.countByStatus(HousekeepingTaskStatus.A_FAIRE),
                housekeepingTaskRepository.countByStatus(HousekeepingTaskStatus.EN_COURS),
                customerRepository.count(),
                extraItemRepository.countByActiveTrue(),
                Math.round(taux * 100.0) / 100.0,
                revenusPayes,
                top
        );
    }
}
