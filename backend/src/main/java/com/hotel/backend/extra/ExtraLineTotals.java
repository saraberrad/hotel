package com.hotel.backend.extra;

import com.hotel.backend.extra.entity.StayExtra;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class ExtraLineTotals {

    private ExtraLineTotals() {
    }

    public static BigDecimal lineTotal(BigDecimal unitPrice, int quantity, BigDecimal taxRatePercent) {
        BigDecimal net = unitPrice.multiply(BigDecimal.valueOf(quantity));
        BigDecimal tax = net.multiply(taxRatePercent).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        return net.add(tax).setScale(2, RoundingMode.HALF_UP);
    }

    public static BigDecimal lineTotal(StayExtra se) {
        return lineTotal(se.getUnitPrice(), se.getQuantity(), se.getTaxRate());
    }
}
