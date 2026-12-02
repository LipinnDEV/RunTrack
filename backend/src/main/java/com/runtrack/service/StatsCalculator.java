package com.runtrack.service;

import com.runtrack.dto.PacePointResponse;
import com.runtrack.dto.PeriodStatsResponse;
import com.runtrack.dto.RunPoint;
import com.runtrack.dto.StatsSummaryResponse;
import com.runtrack.util.PaceCalculator;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.UnaryOperator;
import java.util.stream.IntStream;

/**
 * Calculos puros de estatisticas (sem acesso a banco), compartilhados pelo dashboard e,
 * futuramente, pela pagina de estatisticas. O pace medio e ponderado: tempo total / distancia total.
 */
public final class StatsCalculator {

    private StatsCalculator() {
    }

    public static StatsSummaryResponse summarize(List<RunPoint> points) {
        BigDecimal totalDistance = BigDecimal.ZERO;
        long totalDuration = 0;
        BigDecimal longest = BigDecimal.ZERO;
        for (RunPoint point : points) {
            totalDistance = totalDistance.add(point.distanceKm());
            totalDuration += point.durationSeconds();
            if (point.distanceKm().compareTo(longest) > 0) {
                longest = point.distanceKm();
            }
        }

        int count = points.size();
        BigDecimal averageDistance = count == 0
                ? null
                : totalDistance.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP);
        return new StatsSummaryResponse(count, totalDistance, totalDuration,
                averagePace(totalDistance, totalDuration), averageDistance, count == 0 ? null : longest);
    }

    /** Primeiro dia da semana que contem a data. */
    public static LocalDate weekStart(LocalDate date, DayOfWeek firstDayOfWeek) {
        return date.with(TemporalAdjusters.previousOrSame(firstDayOfWeek));
    }

    /** As ultimas {@code weeks} semanas (da mais antiga a atual), incluindo semanas sem corrida. */
    public static List<PeriodStatsResponse> weekly(List<RunPoint> points, LocalDate today, int weeks,
                                                   DayOfWeek firstDayOfWeek) {
        UnaryOperator<LocalDate> startOf = date -> weekStart(date, firstDayOfWeek);
        LocalDate current = startOf.apply(today);
        int count = Math.max(weeks, 1);
        List<LocalDate> starts = IntStream.range(0, count)
                .mapToObj(index -> current.minusWeeks(count - 1L - index))
                .toList();
        return series(points, starts, startOf);
    }

    /** Os ultimos {@code months} meses (do mais antigo ao atual), incluindo meses sem corrida. */
    public static List<PeriodStatsResponse> monthly(List<RunPoint> points, LocalDate today, int months) {
        UnaryOperator<LocalDate> startOf = date -> date.withDayOfMonth(1);
        LocalDate current = startOf.apply(today);
        int count = Math.max(months, 1);
        List<LocalDate> starts = IntStream.range(0, count)
                .mapToObj(index -> current.minusMonths(count - 1L - index))
                .toList();
        return series(points, starts, startOf);
    }

    /** O pace de cada uma das ultimas {@code limit} corridas, em ordem cronologica. */
    public static List<PacePointResponse> paceEvolution(List<RunPoint> points, int limit) {
        int from = Math.max(points.size() - Math.max(limit, 0), 0);
        return points.subList(from, points.size()).stream()
                .map(point -> new PacePointResponse(point.id(), point.date(),
                        PaceCalculator.secondsPerKm(point.distanceKm(), point.durationSeconds()),
                        point.distanceKm()))
                .toList();
    }

    private static List<PeriodStatsResponse> series(List<RunPoint> points, List<LocalDate> starts,
                                                    UnaryOperator<LocalDate> startOf) {
        Map<LocalDate, Accumulator> byStart = new LinkedHashMap<>();
        starts.forEach(start -> byStart.put(start, new Accumulator()));

        for (RunPoint point : points) {
            Accumulator accumulator = byStart.get(startOf.apply(point.date()));
            if (accumulator != null) {
                accumulator.add(point);
            }
        }

        return byStart.entrySet().stream()
                .map(entry -> entry.getValue().toResponse(entry.getKey()))
                .toList();
    }

    private static Integer averagePace(BigDecimal distanceKm, long durationSeconds) {
        if (distanceKm.signum() <= 0 || durationSeconds <= 0) {
            return null;
        }
        return PaceCalculator.secondsPerKm(distanceKm, durationSeconds);
    }

    private static final class Accumulator {

        private int runCount;
        private BigDecimal distanceKm = BigDecimal.ZERO;
        private long durationSeconds;

        void add(RunPoint point) {
            runCount++;
            distanceKm = distanceKm.add(point.distanceKm());
            durationSeconds += point.durationSeconds();
        }

        PeriodStatsResponse toResponse(LocalDate periodStart) {
            return new PeriodStatsResponse(periodStart, runCount, distanceKm, durationSeconds,
                    averagePace(distanceKm, durationSeconds));
        }
    }
}
