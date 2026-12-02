package com.runtrack.dto;

import com.runtrack.entity.Run;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Dados minimos de uma corrida para os calculos de estatisticas. */
public record RunPoint(Long id, LocalDate date, BigDecimal distanceKm, int durationSeconds) {

    public static RunPoint from(Run run) {
        return new RunPoint(run.getId(), run.getRunDate(), run.getDistanceKm(), run.getDurationSeconds());
    }
}
