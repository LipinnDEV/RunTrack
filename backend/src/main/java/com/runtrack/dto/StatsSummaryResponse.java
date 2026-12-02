package com.runtrack.dto;

import java.math.BigDecimal;

/** Campos de media e maior distancia sao nulos quando nao ha corridas. */
public record StatsSummaryResponse(
        int runCount,
        BigDecimal totalDistanceKm,
        long totalDurationSeconds,
        Integer averagePaceSecondsPerKm,
        BigDecimal averageDistanceKm,
        BigDecimal longestRunKm) {
}
