package com.hotel.backend.stay.service;

import com.hotel.backend.booking.entity.Booking;
import com.hotel.backend.booking.entity.BookingStatus;
import com.hotel.backend.booking.repository.BookingRepository;
import com.hotel.backend.housekeeping.entity.HousekeepingTask;
import com.hotel.backend.housekeeping.entity.HousekeepingTaskStatus;
import com.hotel.backend.housekeeping.repository.HousekeepingTaskRepository;
import com.hotel.backend.room.dto.RoomStatusUpdateRequest;
import com.hotel.backend.room.entity.Room;
import com.hotel.backend.room.entity.RoomStatus;
import com.hotel.backend.room.service.RoomService;
import com.hotel.backend.stay.dto.CheckInRequest;
import com.hotel.backend.stay.dto.StayResponse;
import com.hotel.backend.stay.entity.Stay;
import com.hotel.backend.stay.entity.StayStatus;
import com.hotel.backend.stay.mapper.StayMapper;
import com.hotel.backend.audit.service.AuditService;
import com.hotel.backend.extra.service.StayExtraService;
import com.hotel.backend.stay.repository.StayRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StayService {

    private final StayRepository stayRepository;
    private final BookingRepository bookingRepository;
    private final RoomService roomService;
    private final HousekeepingTaskRepository housekeepingTaskRepository;
    private final StayExtraService stayExtraService;
    private final AuditService auditService;
    private final StayMapper stayMapper;

    @Transactional(readOnly = true)
    public List<StayResponse> list() {
        return stayRepository.findAllWithDetails().stream().map(stayMapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public StayResponse get(Long id) {
        Stay stay = stayRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new IllegalArgumentException("Stay not found"));
        return stayMapper.toResponse(stay);
    }

    @Transactional
    public StayResponse checkIn(CheckInRequest request) {
        Booking booking = bookingRepository.findByIdWithDetails(request.bookingId())
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));
        if (booking.getStatus() != BookingStatus.CONFIRMEE) {
            throw new IllegalArgumentException("Only a CONFIRMEE booking can be checked in");
        }
        Room room = booking.getRoom();
        if (room == null) {
            throw new IllegalArgumentException("Booking has no room assigned");
        }
        if (stayRepository.existsByBooking_Id(booking.getId())) {
            throw new IllegalArgumentException("A stay already exists for this booking");
        }
        if (stayRepository.existsByRoom_IdAndStatus(room.getId(), StayStatus.OUVERT)) {
            throw new IllegalArgumentException("Room already has an active stay");
        }
        RoomStatus rs = room.getStatus();
        if (rs == RoomStatus.OCCUPEE || rs == RoomStatus.HORS_SERVICE || rs == RoomStatus.EN_MENAGE) {
            throw new IllegalArgumentException("Room cannot be checked in (status: " + rs + ")");
        }

        Stay stay = new Stay();
        stay.setBooking(booking);
        stay.setRoom(room);
        stay.setCustomer(booking.getCustomer());
        stay.setCheckInAt(LocalDateTime.now());
        stay.setStatus(StayStatus.OUVERT);
        stay.setTotalAmount(BigDecimal.ZERO);
        stayRepository.save(stay);

        roomService.updateStatus(room.getId(), new RoomStatusUpdateRequest(RoomStatus.OCCUPEE, "Check-in"));

        auditService.record(
                "STAY_CHECK_IN",
                "STAY",
                String.valueOf(stay.getId()),
                "bookingId=" + booking.getId() + ",roomId=" + room.getId());

        return stayMapper.toResponse(reload(stay.getId()));
    }

    @Transactional
    public StayResponse checkOut(Long stayId) {
        Stay stay = stayRepository.findByIdWithDetails(stayId)
                .orElseThrow(() -> new IllegalArgumentException("Stay not found"));
        if (stay.getStatus() != StayStatus.OUVERT) {
            throw new IllegalArgumentException("Stay is not open");
        }

        Booking booking = stay.getBooking();
        long nights = ChronoUnit.DAYS.between(booking.getCheckInDate(), booking.getCheckOutDate());
        if (nights < 1) {
            nights = 1;
        }
        BigDecimal pricePerNight = stay.getRoom().getRoomType().getBasePrice();
        BigDecimal roomTotal = pricePerNight.multiply(BigDecimal.valueOf(nights));
        BigDecimal extrasTotal = stayExtraService.sumForStay(stayId);

        stay.setCheckOutAt(LocalDateTime.now());
        stay.setStatus(StayStatus.CLOTURE);
        stay.setTotalAmount(roomTotal.add(extrasTotal));
        stayRepository.save(stay);

        roomService.updateStatus(
                stay.getRoom().getId(),
                new RoomStatusUpdateRequest(RoomStatus.EN_MENAGE, "Check-out"));

        HousekeepingTask task = new HousekeepingTask();
        task.setRoom(stay.getRoom());
        task.setStay(stay);
        task.setStatus(HousekeepingTaskStatus.A_FAIRE);
        task.setNote("Ménage après départ");
        task.setRequestedAt(LocalDateTime.now());
        housekeepingTaskRepository.save(task);

        auditService.record(
                "STAY_CHECK_OUT",
                "STAY",
                String.valueOf(stayId),
                "totalAmount=" + stay.getTotalAmount() + ",roomId=" + stay.getRoom().getId());

        return stayMapper.toResponse(reload(stayId));
    }

    private Stay reload(Long id) {
        return stayRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new IllegalStateException("Stay not found after save"));
    }
}
