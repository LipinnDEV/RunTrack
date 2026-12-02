package com.runtrack.dto;

import com.runtrack.entity.RouteType;
import com.runtrack.entity.Run;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record RunResponse(
        Long id,
        LocalDate date,
        LocationResponse location,
        BigDecimal distanceKm,
        int durationSeconds,
        int paceSecondsPerKm,
        RouteType routeType,
        String notes,
        Instant createdAt,
        Instant updatedAt) {

    public static RunResponse from(Run run) {
        return new RunResponse(
                run.getId(),
                run.getRunDate(),
                LocationResponse.from(run.getLocation()),
                run.getDistanceKm(),
                run.getDurationSeconds(),
                run.paceSecondsPerKm(),
                run.getRouteType(),
                run.getNotes(),
                run.getCreatedAt(),
                run.getUpdatedAt());
    }
}
