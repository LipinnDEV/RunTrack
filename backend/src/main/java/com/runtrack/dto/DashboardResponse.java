package com.runtrack.dto;

import java.util.List;

/** "recentRuns" vem da mais recente para a mais antiga. */
public record DashboardResponse(
        StatsSummaryResponse summary,
        List<RunResponse> recentRuns,
        List<PeriodStatsResponse> weekly,
        List<PeriodStatsResponse> monthly,
        List<PacePointResponse> paceEvolution) {
}
