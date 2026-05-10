package com.hotel.backend.extra.service;

import com.hotel.backend.extra.dto.ExtraItemCreateRequest;
import com.hotel.backend.extra.dto.ExtraItemResponse;
import com.hotel.backend.extra.entity.ExtraItem;
import com.hotel.backend.extra.repository.ExtraItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ExtraItemService {

    private final ExtraItemRepository extraItemRepository;

    @Transactional(readOnly = true)
    public List<ExtraItemResponse> listActive() {
        return extraItemRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ExtraItemResponse create(ExtraItemCreateRequest request) {
        if (extraItemRepository.existsByCodeIgnoreCase(request.code().trim())) {
            throw new IllegalArgumentException("Code article deja utilise.");
        }
        ExtraItem item = new ExtraItem();
        item.setCode(request.code().trim());
        item.setName(request.name().trim());
        item.setDescription(request.description() == null ? null : request.description().trim());
        item.setUnitPrice(request.unitPrice());
        item.setTaxRate(request.taxRate());
        item.setActive(true);
        extraItemRepository.save(item);
        return toResponse(item);
    }

    private ExtraItemResponse toResponse(ExtraItem e) {
        return new ExtraItemResponse(
                e.getId(),
                e.getCode(),
                e.getName(),
                e.getDescription(),
                e.getUnitPrice(),
                e.getTaxRate(),
                e.isActive()
        );
    }
}
