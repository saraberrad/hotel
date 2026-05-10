package com.hotel.backend.room.controller;

import com.hotel.backend.room.dto.RoomCreateRequest;
import com.hotel.backend.room.dto.RoomResponse;
import com.hotel.backend.room.dto.RoomStatusHistoryResponse;
import com.hotel.backend.room.dto.RoomStatusUpdateRequest;
import com.hotel.backend.room.dto.RoomUpdateRequest;
import com.hotel.backend.room.entity.RoomStatus;
import com.hotel.backend.room.service.RoomService;
import com.hotel.backend.room.service.RoomStatusHistoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
public class RoomController {

    private final RoomService roomService;
    private final RoomStatusHistoryService historyService;

    @GetMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION','ROLE_HOUSEKEEPING')")
    public ResponseEntity<List<RoomResponse>> list(@RequestParam(required = false) RoomStatus status) {
        return ResponseEntity.ok(roomService.list(Optional.ofNullable(status)));
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER')")
    public ResponseEntity<RoomResponse> create(@Valid @RequestBody RoomCreateRequest request) {
        return ResponseEntity.ok(roomService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER')")
    public ResponseEntity<RoomResponse> update(@PathVariable Long id, @Valid @RequestBody RoomUpdateRequest request) {
        return ResponseEntity.ok(roomService.update(id, request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER','ROLE_RECEPTION','ROLE_HOUSEKEEPING')")
    public ResponseEntity<RoomResponse> updateStatus(@PathVariable Long id, @Valid @RequestBody RoomStatusUpdateRequest request) {
        return ResponseEntity.ok(roomService.updateStatus(id, request));
    }

    @GetMapping("/{id}/status-history")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MANAGER')")
    public ResponseEntity<List<RoomStatusHistoryResponse>> statusHistory(@PathVariable Long id) {
        return ResponseEntity.ok(historyService.listByRoom(id).stream()
                .map(h -> new RoomStatusHistoryResponse(
                        h.getId(),
                        h.getOldStatus() == null ? null : h.getOldStatus().name(),
                        h.getNewStatus() == null ? null : h.getNewStatus().name(),
                        h.getChangedByUser() == null ? null : h.getChangedByUser().getEmail(),
                        h.getNote(),
                        h.getChangedAt()
                ))
                .toList());
    }
}

