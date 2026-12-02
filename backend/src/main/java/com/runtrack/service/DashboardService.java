package com.runtrack.service;

import com.runtrack.dto.DashboardResponse;
import com.runtrack.dto.RunPoint;
import com.runtrack.dto.RunResponse;
import com.runtrack.entity.Run;
import com.runtrack.repository.RunRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.IntStream;

@Service
public class DashboardService {

    static final int WEEKS = 12;
    static final int MONTHS = 12;
    static final int PACE_POINTS = 20;
    static final int RECENT_RUNS = 5;

    private final RunRepository runRepository;
    private final CurrentUserProvider currentUser;
    private final PreferencesService preferencesService;
    private final Clock clock;

    public DashboardService(RunRepository runRepository, CurrentUserProvider currentUser,
                            PreferencesService preferencesService, Clock clock) {
        this.runRepository = runRepository;
        this.currentUser = currentUser;
        this.preferencesService = preferencesService;
        this.clock = clock;
    }

    /**
     * Carrega as corridas do usuario uma unica vez e agrega em memoria. Para o volume de um uso pessoal
     * e suficiente; se o historico crescer muito, vale migrar para agregacoes em SQL.
     */
    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {
        List<Run> runs = runRepository.findByUserIdOrderByRunDateAscIdAsc(currentUser.currentUserId());
        List<RunPoint> points = runs.stream().map(RunPoint::from).toList();
        LocalDate today = LocalDate.now(clock);

        int recentCount = Math.min(RECENT_RUNS, runs.size());
        List<RunResponse> recentRuns = IntStream.range(0, recentCount)
                .mapToObj(index -> RunResponse.from(runs.get(runs.size() - 1 - index)))
                .toList();

        return new DashboardResponse(
                StatsCalculator.summarize(points),
                recentRuns,
                StatsCalculator.weekly(points, today, WEEKS, preferencesService.weekStartsOn()),
                StatsCalculator.monthly(points, today, MONTHS),
                StatsCalculator.paceEvolution(points, PACE_POINTS));
    }
}
