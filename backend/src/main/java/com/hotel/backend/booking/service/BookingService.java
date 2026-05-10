package com.hotel.backend.booking.service;

import com.hotel.backend.booking.dto.AvailabilityResponse;
import com.hotel.backend.booking.dto.BookingCreateRequest;
import com.hotel.backend.booking.dto.BookingResponse;
import com.hotel.backend.booking.dto.BookingStatusPatchRequest;
import com.hotel.backend.booking.dto.BookingUpdateRequest;
import com.hotel.backend.booking.entity.Booking;
import com.hotel.backend.booking.entity.BookingStatus;
import com.hotel.backend.booking.mapper.BookingMapper;
import com.hotel.backend.booking.repository.BookingRepository;
import com.hotel.backend.audit.service.AuditService;
import com.hotel.backend.common.security.CurrentUserService;
import com.hotel.backend.customer.entity.Customer;
import com.hotel.backend.customer.repository.CustomerRepository;
import com.hotel.backend.room.entity.Room;
import com.hotel.backend.room.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class BookingService {

    private static final List<BookingStatus> BLOCKING_STATUSES =
            List.of(BookingStatus.EN_ATTENTE, BookingStatus.CONFIRMEE);

    private final BookingRepository bookingRepository;
    private final CustomerRepository customerRepository;
    private final RoomRepository roomRepository;
    private final BookingMapper bookingMapper;
    private final CurrentUserService currentUserService;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public List<BookingResponse> list(Optional<BookingStatus> status) {
        List<Booking> rows = status
                .map(bookingRepository::findAllWithDetailsByStatus)
                .orElseGet(bookingRepository::findAllWithDetails);
        return rows.stream().map(bookingMapper::toResponse).toList();
    }

    /** Fenêtre de dates pour la vue planning réception (arrivées prévues). */
    @Transactional(readOnly = true)
    public List<BookingResponse> listPlanning(LocalDate from, LocalDate to) {
        return bookingRepository.findForReceptionPlanning(from, to).stream()
                .map(bookingMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public BookingResponse get(Long id) {
        Booking b = bookingRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));
        return bookingMapper.toResponse(b);
    }

    @Transactional(readOnly = true)
    public AvailabilityResponse checkAvailability(Long roomId, LocalDate checkIn, LocalDate checkOut, Long excludeBookingId) {
        validateDates(checkIn, checkOut);
        roomRepository.findById(roomId).orElseThrow(() -> new IllegalArgumentException("Room not found"));
        boolean available = bookingRepository.countOverlapping(
                roomId, checkIn, checkOut, excludeBookingId, BLOCKING_STATUSES) == 0;
        return new AvailabilityResponse(roomId, checkIn, checkOut, available);
    }

    @Transactional
    public BookingResponse create(BookingCreateRequest request) {
        validateDates(request.checkInDate(), request.checkOutDate());
        Customer customer = customerRepository.findById(request.customerId())
                .orElseThrow(() -> new IllegalArgumentException("Customer not found"));
        Room room = resolveRoom(request.roomId());
        if (room != null) {
            ensureNoOverlap(room.getId(), request.checkInDate(), request.checkOutDate(), null);
        }

        Booking booking = new Booking();
        booking.setCustomer(customer);
        booking.setRoom(room);
        booking.setCheckInDate(request.checkInDate());
        booking.setCheckOutDate(request.checkOutDate());
        booking.setGuestsCount(request.guestsCount());
        booking.setStatus(BookingStatus.EN_ATTENTE);
        booking.setPaymentType(request.paymentType());
        booking.setNotes(request.notes());
        booking.setCreatedBy(currentUserService.getCurrentUser().orElse(null));
        bookingRepository.save(booking);
        auditService.record(
                "BOOKING_CREATE",
                "BOOKING",
                String.valueOf(booking.getId()),
                "customerId=" + customer.getId());
        return bookingMapper.toResponse(reload(booking.getId()));
    }

    @Transactional
    public BookingResponse update(Long id, BookingUpdateRequest request) {
        Booking booking = bookingRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));
        if (booking.getStatus() == BookingStatus.ANNULEE) {
            throw new IllegalArgumentException("Cannot update a cancelled booking");
        }
        validateDates(request.checkInDate(), request.checkOutDate());
        Room room = resolveRoom(request.roomId());
        if (room != null) {
            ensureNoOverlap(room.getId(), request.checkInDate(), request.checkOutDate(), id);
        }
        booking.setRoom(room);
        booking.setCheckInDate(request.checkInDate());
        booking.setCheckOutDate(request.checkOutDate());
        booking.setGuestsCount(request.guestsCount());
        booking.setPaymentType(request.paymentType());
        booking.setNotes(request.notes());
        bookingRepository.save(booking);
        return bookingMapper.toResponse(reload(id));
    }

    @Transactional
    public BookingResponse updateStatus(Long id, BookingStatusPatchRequest request) {
        Booking booking = bookingRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));
        BookingStatus next = request.status();

        if (booking.getStatus() == BookingStatus.ANNULEE && next != BookingStatus.ANNULEE) {
            throw new IllegalArgumentException("Cannot change status of a cancelled booking");
        }
        if (next == BookingStatus.EN_ATTENTE) {
            throw new IllegalArgumentException("Status EN_ATTENTE is set only on creation");
        }
        if (next == BookingStatus.ANNULEE) {
            booking.setStatus(BookingStatus.ANNULEE);
            bookingRepository.save(booking);
            auditService.record(
                    "BOOKING_STATUS",
                    "BOOKING",
                    String.valueOf(id),
                    "status=ANNULEE");
            return bookingMapper.toResponse(reload(id));
        }
        if (next == BookingStatus.CONFIRMEE) {
            if (booking.getRoom() == null) {
                throw new IllegalArgumentException("Cannot confirm without an assigned room");
            }
            ensureNoOverlap(
                    booking.getRoom().getId(),
                    booking.getCheckInDate(),
                    booking.getCheckOutDate(),
                    id);
        }
        booking.setStatus(next);
        bookingRepository.save(booking);
        auditService.record(
                "BOOKING_STATUS",
                "BOOKING",
                String.valueOf(id),
                "status=" + next);
        return bookingMapper.toResponse(reload(id));
    }

    private Room resolveRoom(Long roomId) {
        if (roomId == null) {
            return null;
        }
        return roomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found"));
    }

    private void ensureNoOverlap(Long roomId, LocalDate checkIn, LocalDate checkOut, Long excludeBookingId) {
        if (bookingRepository.countOverlapping(roomId, checkIn, checkOut, excludeBookingId, BLOCKING_STATUSES) > 0) {
            throw new IllegalArgumentException("Room is already booked for this period");
        }
    }

    private void validateDates(LocalDate checkIn, LocalDate checkOut) {
        if (!checkOut.isAfter(checkIn)) {
            throw new IllegalArgumentException("checkOutDate must be after checkInDate");
        }
    }

    private Booking reload(Long id) {
        return bookingRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new IllegalStateException("Booking not found after save"));
    }
}
