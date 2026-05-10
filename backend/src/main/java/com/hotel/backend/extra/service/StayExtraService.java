package com.hotel.backend.extra.service;

import com.hotel.backend.extra.ExtraLineTotals;
import com.hotel.backend.extra.dto.StayExtraAddRequest;
import com.hotel.backend.extra.dto.StayExtraResponse;
import com.hotel.backend.extra.entity.ExtraItem;
import com.hotel.backend.extra.entity.StayExtra;
import com.hotel.backend.extra.repository.ExtraItemRepository;
import com.hotel.backend.extra.repository.StayExtraRepository;
import com.hotel.backend.stay.entity.Stay;
import com.hotel.backend.stay.entity.StayStatus;
import com.hotel.backend.stay.repository.StayRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StayExtraService {

    private final StayExtraRepository stayExtraRepository;
    private final StayRepository stayRepository;
    private final ExtraItemRepository extraItemRepository;

    @Transactional(readOnly = true)
    public BigDecimal sumForStay(Long stayId) {
        return stayExtraRepository.findWithItemByStayId(stayId).stream()
                .map(ExtraLineTotals::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    @Transactional(readOnly = true)
    public List<StayExtra> listEntitiesForStay(Long stayId) {
        return stayExtraRepository.findWithItemByStayId(stayId);
    }

    @Transactional(readOnly = true)
    public List<StayExtraResponse> listForStay(Long stayId) {
        stayRepository.findById(stayId).orElseThrow(() -> new IllegalArgumentException("Sejour introuvable."));
        return stayExtraRepository.findWithItemByStayId(stayId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public StayExtraResponse add(Long stayId, StayExtraAddRequest request) {
        Stay stay = stayRepository.findById(stayId)
                .orElseThrow(() -> new IllegalArgumentException("Sejour introuvable."));
        if (stay.getStatus() != StayStatus.OUVERT) {
            throw new IllegalArgumentException("Extras uniquement sur un sejour OUVERT.");
        }
        ExtraItem item = extraItemRepository.findById(request.extraItemId())
                .orElseThrow(() -> new IllegalArgumentException("Article extra introuvable."));
        if (!item.isActive()) {
            throw new IllegalArgumentException("Article extra inactif.");
        }
        StayExtra row = new StayExtra();
        row.setStay(stay);
        row.setExtraItem(item);
        row.setQuantity(request.quantity());
        row.setUnitPrice(item.getUnitPrice());
        row.setTaxRate(item.getTaxRate());
        stayExtraRepository.save(row);
        return toResponse(row);
    }

    @Transactional
    public void delete(Long stayId, Long stayExtraId) {
        Stay stay = stayRepository.findById(stayId)
                .orElseThrow(() -> new IllegalArgumentException("Sejour introuvable."));
        if (stay.getStatus() != StayStatus.OUVERT) {
            throw new IllegalArgumentException("Suppression impossible : sejour non ouvert.");
        }
        StayExtra row = stayExtraRepository.findByIdAndStayId(stayExtraId, stayId)
                .orElseThrow(() -> new IllegalArgumentException("Ligne extra introuvable."));
        stayExtraRepository.delete(row);
    }

    private StayExtraResponse toResponse(StayExtra e) {
        return new StayExtraResponse(
                e.getId(),
                e.getStay().getId(),
                e.getExtraItem().getId(),
                e.getExtraItem().getCode(),
                e.getExtraItem().getName(),
                e.getQuantity(),
                e.getUnitPrice(),
                e.getTaxRate(),
                ExtraLineTotals.lineTotal(e)
        );
    }
}
