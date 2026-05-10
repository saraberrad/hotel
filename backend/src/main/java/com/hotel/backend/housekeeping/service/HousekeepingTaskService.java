package com.hotel.backend.housekeeping.service;

import com.hotel.backend.housekeeping.dto.HousekeepingTaskResponse;
import com.hotel.backend.housekeeping.dto.HousekeepingTaskUpdateRequest;
import com.hotel.backend.housekeeping.entity.HousekeepingTask;
import com.hotel.backend.housekeeping.entity.HousekeepingTaskStatus;
import com.hotel.backend.housekeeping.repository.HousekeepingTaskRepository;
import com.hotel.backend.room.dto.RoomStatusUpdateRequest;
import com.hotel.backend.room.entity.RoomStatus;
import com.hotel.backend.room.service.RoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class HousekeepingTaskService {

    private final HousekeepingTaskRepository housekeepingTaskRepository;
    private final RoomService roomService;

    @Transactional(readOnly = true)
    public List<HousekeepingTaskResponse> list() {
        return housekeepingTaskRepository.findAllForListing().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public HousekeepingTaskResponse get(Long id) {
        HousekeepingTask task = housekeepingTaskRepository.findGraphById(id)
                .orElseThrow(() -> new IllegalArgumentException("Tache menage introuvable"));
        return toResponse(task);
    }

    @Transactional
    public HousekeepingTaskResponse update(Long id, HousekeepingTaskUpdateRequest request) {
        HousekeepingTask task = housekeepingTaskRepository.findGraphById(id)
                .orElseThrow(() -> new IllegalArgumentException("Tache menage introuvable"));

        task.setStatus(request.status());
        if (request.note() != null && !request.note().isBlank()) {
            task.setNote(request.note());
        }

        if (request.status() == HousekeepingTaskStatus.TERMINE) {
            task.setCompletedAt(LocalDateTime.now());
            if (task.getRoom().getStatus() == RoomStatus.EN_MENAGE) {
                roomService.updateStatus(
                        task.getRoom().getId(),
                        new RoomStatusUpdateRequest(RoomStatus.DISPONIBLE, "Ménage terminé")
                );
            }
        } else {
            task.setCompletedAt(null);
        }

        housekeepingTaskRepository.save(task);
        HousekeepingTask reloaded = housekeepingTaskRepository.findGraphById(id)
                .orElseThrow(() -> new IllegalStateException("Tache introuvable apres enregistrement"));
        return toResponse(reloaded);
    }

    private HousekeepingTaskResponse toResponse(HousekeepingTask t) {
        return new HousekeepingTaskResponse(
                t.getId(),
                t.getRoom().getId(),
                t.getRoom().getRoomNumber(),
                t.getStay() == null ? null : t.getStay().getId(),
                t.getStatus().name(),
                t.getNote(),
                t.getRequestedAt(),
                t.getCompletedAt(),
                t.getAssignedTo() == null ? null : t.getAssignedTo().getEmail()
        );
    }
}
