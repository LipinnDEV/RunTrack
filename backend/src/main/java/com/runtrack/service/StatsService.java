package com.runtrack.service;

import com.runtrack.dto.RunPoint;
import com.runtrack.dto.StatsSummaryResponse;
import com.runtrack.exception.BusinessRuleException;
import com.runtrack.repository.RunRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class StatsService {

    private final RunRepository runRepository;
    private final CurrentUserProvider currentUser;

    public StatsService(RunRepository runRepository, CurrentUserProvider currentUser) {
        this.runRepository = runRepository;
        this.currentUser = currentUser;
    }

    /** Estatisticas das corridas registradas entre as duas datas (inclusive). */
    @Transactional(readOnly = true)
    public StatsSummaryResponse summary(LocalDate from, LocalDate to) {
        if (from.isAfter(to)) {
            throw new BusinessRuleException("A data inicial não pode ser posterior à data final");
        }
        List<RunPoint> points = runRepository
                .findByUserIdAndRunDateBetweenOrderByRunDateAscIdAsc(currentUser.currentUserId(), from, to).stream()
                .map(RunPoint::from)
                .toList();
        return StatsCalculator.summarize(points);
    }
}
