package com.runtrack.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record PeriodStatsResponse(
        LocalDate periodStart,
        int runCount,
        BigDecimal distanceKm,
        long durationSeconds,
        Integer averagePaceSecondsPerKm) {
}
