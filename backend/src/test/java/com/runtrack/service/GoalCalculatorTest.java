package com.runtrack.service;

import com.runtrack.dto.GoalResponse;
import com.runtrack.dto.RunPoint;
import com.runtrack.entity.GoalType;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class GoalCalculatorTest {

    private static final LocalDate QUARTA = LocalDate.parse("2026-11-18");

    private static RunPoint run(String date, String km) {
        return new RunPoint(null, LocalDate.parse(date), new BigDecimal(km), 1800);
    }

    @Test
    void metaSemanalDeDistanciaConsideraApenasASemanaAtual() {
        List<RunPoint> points = List.of(run("2026-11-15", "9"), run("2026-11-16", "5"), run("2026-11-18", "5"));

        GoalResponse goal = GoalCalculator.progress(GoalType.WEEKLY_DISTANCE_KM, new BigDecimal("20"),
                points, QUARTA, DayOfWeek.MONDAY);

        assertThat(goal.current()).isEqualByComparingTo("10");
        assertThat(goal.percent()).isEqualTo(50);
        assertThat(goal.periodStart()).isEqualTo(LocalDate.parse("2026-11-16"));
        assertThat(goal.periodEnd()).isEqualTo(LocalDate.parse("2026-11-22"));
    }

    @Test
    void semanaComecandoNoDomingoIncluiODomingoAnterior() {
        List<RunPoint> points = List.of(run("2026-11-15", "9"), run("2026-11-18", "5"));

        GoalResponse goal = GoalCalculator.progress(GoalType.WEEKLY_DISTANCE_KM, new BigDecimal("14"),
                points, QUARTA, DayOfWeek.SUNDAY);

        assertThat(goal.periodStart()).isEqualTo(LocalDate.parse("2026-11-15"));
        assertThat(goal.current()).isEqualByComparingTo("14");
        assertThat(goal.percent()).isEqualTo(100);
    }

    @Test
    void metaMensalDeCorridasContaApenasOMesAtual() {
        List<RunPoint> points = List.of(run("2026-10-30", "5"), run("2026-11-02", "5"),
                run("2026-11-09", "5"), run("2026-11-16", "5"));

        GoalResponse goal = GoalCalculator.progress(GoalType.MONTHLY_RUNS, new BigDecimal("8"),
                points, QUARTA, DayOfWeek.MONDAY);

        assertThat(goal.current()).isEqualByComparingTo("3");
        assertThat(goal.percent()).isEqualTo(38);
        assertThat(goal.periodStart()).isEqualTo(LocalDate.parse("2026-11-01"));
        assertThat(goal.periodEnd()).isEqualTo(LocalDate.parse("2026-11-30"));
    }

    @Test
    void percentualPodeUltrapassarCemQuandoAMetaEhSuperada() {
        GoalResponse goal = GoalCalculator.progress(GoalType.MONTHLY_DISTANCE_KM, new BigDecimal("5"),
                List.of(run("2026-11-10", "10")), QUARTA, DayOfWeek.MONDAY);

        assertThat(goal.percent()).isEqualTo(200);
    }

    @Test
    void semCorridasOProgressoEhZero() {
        GoalResponse goal = GoalCalculator.progress(GoalType.WEEKLY_RUNS, new BigDecimal("3"),
                List.of(), QUARTA, DayOfWeek.MONDAY);

        assertThat(goal.current()).isEqualByComparingTo("0");
        assertThat(goal.percent()).isZero();
    }
}
