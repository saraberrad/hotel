package com.hotel.backend.audit.service;

import com.hotel.backend.audit.dto.AuditLogResponse;
import com.hotel.backend.audit.entity.AuditLog;
import com.hotel.backend.audit.repository.AuditLogRepository;
import com.hotel.backend.common.security.CurrentUserService;
import com.hotel.backend.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditService {

    private static final int MAX_ACTION_LEN = 100;
    private static final int MAX_TARGET_TYPE_LEN = 100;
    private static final int MAX_TARGET_ID_LEN = 100;

    private final AuditLogRepository auditLogRepository;
    private final CurrentUserService currentUserService;

    @Transactional
    public void record(User actor, String action, String targetType, String targetId, String details) {
        AuditLog row = new AuditLog();
        row.setActor(actor);
        row.setAction(truncate(action, MAX_ACTION_LEN));
        row.setTargetType(truncate(targetType, MAX_TARGET_TYPE_LEN));
        row.setTargetId(targetId == null ? null : truncate(targetId, MAX_TARGET_ID_LEN));
        row.setDetails(details);
        auditLogRepository.save(row);
    }

    @Transactional
    public void record(String action, String targetType, String targetId, String details) {
        record(currentUserService.getCurrentUser().orElse(null), action, targetType, targetId, details);
    }

    @Transactional(readOnly = true)
    public List<AuditLogResponse> listRecent(int limit) {
        int safe = Math.min(Math.max(limit, 1), 500);
        return auditLogRepository.findAllRecent(PageRequest.of(0, safe, Sort.by(Sort.Direction.DESC, "createdAt")))
                .getContent()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private AuditLogResponse toResponse(AuditLog a) {
        return new AuditLogResponse(
                a.getId(),
                a.getActor() == null ? null : a.getActor().getEmail(),
                a.getAction(),
                a.getTargetType(),
                a.getTargetId(),
                a.getDetails(),
                a.getCreatedAt()
        );
    }

    private static String truncate(String s, int max) {
        if (s == null) {
            return "";
        }
        return s.length() <= max ? s : s.substring(0, max);
    }
}
