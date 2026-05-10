package com.hotel.backend.extra.repository;

import com.hotel.backend.extra.entity.ExtraItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ExtraItemRepository extends JpaRepository<ExtraItem, Long> {

    long countByActiveTrue();

    boolean existsByCodeIgnoreCase(String code);

    Optional<ExtraItem> findByCodeIgnoreCase(String code);

    List<ExtraItem> findByActiveTrueOrderByNameAsc();
}
