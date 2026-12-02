package com.runtrack.service;

import com.runtrack.dto.GoalResponse;
import com.runtrack.dto.RunPoint;
import com.runtrack.entity.GoalType;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

/** Progresso de metas no periodo atual (semana ou mes civil). Sem acesso a banco. */
public final class GoalCalculator {

    private GoalCalculator() {
    }

    public static LocalDate periodStart(GoalType type, LocalDate today, DayOfWeek firstDayOfWeek) {
        return type.isWeekly() ? StatsCalculator.weekStart(today, firstDayOfWeek) : today.withDayOfMonth(1);
    }

    public static LocalDate periodEnd(GoalType type, LocalDate periodStart) {
        return type.isWeekly() ? periodStart.plusDays(6) : periodStart.with(TemporalAdjusters.lastDayOfMonth());
    }

    public static GoalResponse progress(GoalType type, BigDecimal target, List<RunPoint> points,
                                        LocalDate today, DayOfWeek firstDayOfWeek) {
        LocalDate start = periodStart(type, today, firstDayOfWeek);
        LocalDate end = periodEnd(type, start);

        BigDecimal distance = BigDecimal.ZERO;
        int runs = 0;
        for (RunPoint point : points) {
            if (!point.date().isBefore(start) && !point.date().isAfter(end)) {
                runs++;
                distance = distance.add(point.distanceKm());
            }
        }

        BigDecimal current = type.isDistance() ? distance : BigDecimal.valueOf(runs);
        int percent = current.multiply(BigDecimal.valueOf(100)).divide(target, 0, RoundingMode.HALF_UP).intValue();
        return new GoalResponse(type, target, current, percent, start, end);
    }
}
