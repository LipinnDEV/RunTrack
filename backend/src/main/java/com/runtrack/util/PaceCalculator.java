package com.runtrack.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class PaceCalculator {

    private PaceCalculator() {
    }

    /** Pace em segundos por quilometro: duracao total em segundos / distancia em km, arredondado ao segundo. */
    public static int secondsPerKm(BigDecimal distanceKm, long durationSeconds) {
        if (distanceKm == null || distanceKm.signum() <= 0) {
            throw new IllegalArgumentException("A distância deve ser maior que zero");
        }
        if (durationSeconds <= 0) {
            throw new IllegalArgumentException("A duração deve ser maior que zero");
        }
        return BigDecimal.valueOf(durationSeconds)
                .divide(distanceKm, 0, RoundingMode.HALF_UP)
                .intValueExact();
    }
}
