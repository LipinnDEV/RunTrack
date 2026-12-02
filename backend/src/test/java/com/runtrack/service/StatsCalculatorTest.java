package com.runtrack.service;

import com.runtrack.dto.PacePointResponse;
import com.runtrack.dto.PeriodStatsResponse;
import com.runtrack.dto.RunPoint;
import com.runtrack.dto.StatsSummaryResponse;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class StatsCalculatorTest {

    private static RunPoint run(long id, String date, String km, int seconds) {
        return new RunPoint(id, LocalDate.parse(date), new BigDecimal(km), seconds);
    }

    @Test
    void resumoSemCorridasNaoInventaMedias() {
        StatsSummaryResponse summary = StatsCalculator.summarize(List.of());

        assertThat(summary.runCount()).isZero();
        assertThat(summary.totalDistanceKm()).isEqualByComparingTo("0");
        assertThat(summary.totalDurationSeconds()).isZero();
        assertThat(summary.averagePaceSecondsPerKm()).isNull();
        assertThat(summary.averageDistanceKm()).isNull();
        assertThat(summary.longestRunKm()).isNull();
    }

    @Test
    void paceMedioEPonderadoPelaDistancia() {
        List<RunPoint> points = List.of(
                run(1, "2026-11-02", "5", 1800),
                run(2, "2026-11-04", "10", 3000));

        StatsSummaryResponse summary = StatsCalculator.summarize(points);

        assertThat(summary.runCount()).isEqualTo(2);
        assertThat(summary.totalDistanceKm()).isEqualByComparingTo("15");
        assertThat(summary.totalDurationSeconds()).isEqualTo(4800);
        assertThat(summary.averagePaceSecondsPerKm()).isEqualTo(320);
        assertThat(summary.averageDistanceKm()).isEqualByComparingTo("7.50");
        assertThat(summary.longestRunKm()).isEqualByComparingTo("10");
    }

    @Test
    void semanasComecamNaSegundaEIncluemSemanasVazias() {
        LocalDate quarta = LocalDate.parse("2026-11-18");
        List<RunPoint> points = List.of(
                run(1, "2026-11-15", "4", 1440),
                run(2, "2026-11-16", "5", 1800),
                run(3, "2026-11-18", "5", 1800),
                run(4, "2025-01-01", "9", 3000));

        List<PeriodStatsResponse> weeks = StatsCalculator.weekly(points, quarta, 3, DayOfWeek.MONDAY);

        assertThat(weeks).extracting(PeriodStatsResponse::periodStart)
                .containsExactly(LocalDate.parse("2026-11-02"), LocalDate.parse("2026-11-09"), LocalDate.parse("2026-11-16"));
        assertThat(weeks).extracting(PeriodStatsResponse::runCount).containsExactly(0, 1, 2);
        assertThat(weeks.get(0).averagePaceSecondsPerKm()).isNull();
        assertThat(weeks.get(1).distanceKm()).isEqualByComparingTo("4");
        assertThat(weeks.get(2).distanceKm()).isEqualByComparingTo("10");
        assertThat(weeks.get(2).averagePaceSecondsPerKm()).isEqualTo(360);
    }

    @Test
    void mesesAgrupamPorMesCivil() {
        List<RunPoint> points = List.of(
                run(1, "2026-10-31", "5", 1800),
                run(2, "2026-11-01", "6", 2100));

        List<PeriodStatsResponse> months = StatsCalculator.monthly(points, LocalDate.parse("2026-11-24"), 3);

        assertThat(months).extracting(PeriodStatsResponse::periodStart)
                .containsExactly(LocalDate.parse("2026-09-01"), LocalDate.parse("2026-10-01"), LocalDate.parse("2026-11-01"));
        assertThat(months).extracting(PeriodStatsResponse::runCount).containsExactly(0, 1, 1);
        assertThat(months.get(2).distanceKm()).isEqualByComparingTo("6");
    }

    @Test
    void evolucaoDoPaceTrazAsUltimasCorridasEmOrdemCronologica() {
        List<RunPoint> points = List.of(
                run(1, "2026-11-02", "5", 1800),
                run(2, "2026-11-04", "5", 1750),
                run(3, "2026-11-06", "4", 1440));

        List<PacePointResponse> pace = StatsCalculator.paceEvolution(points, 2);

        assertThat(pace).extracting(PacePointResponse::runId).containsExactly(2L, 3L);
        assertThat(pace).extracting(PacePointResponse::paceSecondsPerKm).containsExactly(350, 360);
    }
}
