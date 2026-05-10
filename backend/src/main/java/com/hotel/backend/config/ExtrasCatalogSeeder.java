package com.hotel.backend.config;

import com.hotel.backend.extra.entity.ExtraItem;
import com.hotel.backend.extra.repository.ExtraItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Dev: insère un petit catalogue d'extras si la table est vide.
 * Désactiver en prod : APP_SEED_EXTRAS=false
 */
@Component
@RequiredArgsConstructor
public class ExtrasCatalogSeeder implements CommandLineRunner {

    private final ExtraItemRepository extraItemRepository;

    @Value("${app.seed.extras.enabled:true}")
    private boolean enabled;

    @Override
    public void run(String... args) {
        if (!enabled) {
            return;
        }
        if (extraItemRepository.count() > 0) {
            return;
        }

        ExtraItem minibar = new ExtraItem();
        minibar.setCode("MINIBAR");
        minibar.setName("Minibar");
        minibar.setDescription("Consommations minibar");
        minibar.setUnitPrice(new BigDecimal("15.00"));
        minibar.setTaxRate(new BigDecimal("10.00"));
        minibar.setActive(true);
        extraItemRepository.save(minibar);

        ExtraItem breakfast = new ExtraItem();
        breakfast.setCode("PETITDEJ");
        breakfast.setName("Petit-déjeuner");
        breakfast.setDescription("Supplément petit-déjeuner");
        breakfast.setUnitPrice(new BigDecimal("12.00"));
        breakfast.setTaxRate(new BigDecimal("10.00"));
        breakfast.setActive(true);
        extraItemRepository.save(breakfast);
    }
}
