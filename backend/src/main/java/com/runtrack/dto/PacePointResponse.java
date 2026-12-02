package com.runtrack.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record PacePointResponse(Long runId, LocalDate date, int paceSecondsPerKm, BigDecimal distanceKm) {
}
