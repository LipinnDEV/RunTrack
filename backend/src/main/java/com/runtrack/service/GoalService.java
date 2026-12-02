package com.runtrack.service;

import com.runtrack.dto.GoalRequest;
import com.runtrack.dto.GoalResponse;
import com.runtrack.dto.RunPoint;
import com.runtrack.entity.Goal;
import com.runtrack.entity.GoalType;
import com.runtrack.exception.BusinessRuleException;
import com.runtrack.exception.ResourceNotFoundException;
import com.runtrack.repository.GoalRepository;
import com.runtrack.repository.RunRepository;
import com.runtrack.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

@Service
public class GoalService {

    private final GoalRepository goalRepository;
    private final RunRepository runRepository;
    private final UserRepository userRepository;
    private final PreferencesService preferencesService;
    private final CurrentUserProvider currentUser;
    private final Clock clock;

    public GoalService(GoalRepository goalRepository, RunRepository runRepository, UserRepository userRepository,
                       PreferencesService preferencesService, CurrentUserProvider currentUser, Clock clock) {
        this.goalRepository = goalRepository;
        this.runRepository = runRepository;
        this.userRepository = userRepository;
        this.preferencesService = preferencesService;
        this.currentUser = currentUser;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<GoalResponse> list() {
        Long userId = currentUser.currentUserId();
        return withProgress(userId, goalRepository.findByUserIdOrderByIdAsc(userId));
    }

    /** Define ou altera a meta de um tipo (no maximo uma por tipo). */
    @Transactional
    public GoalResponse upsert(GoalType type, GoalRequest request) {
        BigDecimal target = request.target();
        if (!type.isDistance() && target.stripTrailingZeros().scale() > 0) {
            throw new BusinessRuleException("A meta de corridas deve ser um número inteiro");
        }

        Long userId = currentUser.currentUserId();
        Goal goal = goalRepository.findByUserIdAndType(userId, type).orElse(null);
        if (goal == null) {
            goal = new Goal(userRepository.getReferenceById(userId), type, target);
        } else {
            goal.updateTarget(target);
        }
        return withProgress(userId, List.of(goalRepository.save(goal))).get(0);
    }

    @Transactional
    public void delete(GoalType type) {
        Goal goal = goalRepository.findByUserIdAndType(currentUser.currentUserId(), type)
                .orElseThrow(() -> new ResourceNotFoundException("Meta não encontrada"));
        goalRepository.delete(goal);
    }

    private List<GoalResponse> withProgress(Long userId, List<Goal> goals) {
        if (goals.isEmpty()) {
            return List.of();
        }
        DayOfWeek firstDay = preferencesService.weekStartsOn();
        LocalDate today = LocalDate.now(clock);
        LocalDate earliest = goals.stream()
                .map(goal -> GoalCalculator.periodStart(goal.getType(), today, firstDay))
                .min(Comparator.naturalOrder())
                .orElse(today);

        List<RunPoint> points = runRepository
                .findByUserIdAndRunDateBetweenOrderByRunDateAscIdAsc(userId, earliest, today).stream()
                .map(RunPoint::from)
                .toList();
        return goals.stream()
                .map(goal -> GoalCalculator.progress(goal.getType(), goal.getTargetValue(), points, today, firstDay))
                .toList();
    }
}
