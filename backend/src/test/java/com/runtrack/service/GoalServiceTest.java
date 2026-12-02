package com.runtrack.service;

import com.runtrack.dto.GoalRequest;
import com.runtrack.dto.GoalResponse;
import com.runtrack.entity.Goal;
import com.runtrack.entity.GoalType;
import com.runtrack.entity.Location;
import com.runtrack.entity.RouteType;
import com.runtrack.entity.Run;
import com.runtrack.entity.User;
import com.runtrack.exception.BusinessRuleException;
import com.runtrack.exception.ResourceNotFoundException;
import com.runtrack.repository.GoalRepository;
import com.runtrack.repository.RunRepository;
import com.runtrack.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GoalServiceTest {

    private static final Long USER_ID = 1L;

    @Mock
    private GoalRepository goalRepository;
    @Mock
    private RunRepository runRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private PreferencesService preferencesService;
    @Mock
    private CurrentUserProvider currentUser;

    private GoalService goalService;

    @BeforeEach
    void setUp() {
        Clock clock = Clock.fixed(Instant.parse("2026-11-18T15:00:00Z"), ZoneOffset.UTC);
        goalService = new GoalService(goalRepository, runRepository, userRepository, preferencesService,
                currentUser, clock);
    }

    @Test
    void rejeitaMetaDeCorridasFracionada() {
        assertThatThrownBy(() -> goalService.upsert(GoalType.WEEKLY_RUNS, new GoalRequest(new BigDecimal("2.5"))))
                .isInstanceOf(BusinessRuleException.class);
    }

    @Test
    void criaMetaNovaJaComOProgressoDoPeriodoAtual() {
        User user = new User("Corredor");
        Run run = new Run(user, new Location(user, "Rua"), LocalDate.parse("2026-11-17"), new BigDecimal("5"),
                1800, RouteType.ASPHALT, null);
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(goalRepository.findByUserIdAndType(USER_ID, GoalType.WEEKLY_DISTANCE_KM)).thenReturn(Optional.empty());
        when(userRepository.getReferenceById(USER_ID)).thenReturn(user);
        when(goalRepository.save(any(Goal.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(preferencesService.weekStartsOn()).thenReturn(DayOfWeek.MONDAY);
        when(runRepository.findByUserIdAndRunDateBetweenOrderByRunDateAscIdAsc(USER_ID,
                LocalDate.parse("2026-11-16"), LocalDate.parse("2026-11-18"))).thenReturn(List.of(run));

        GoalResponse response = goalService.upsert(GoalType.WEEKLY_DISTANCE_KM, new GoalRequest(new BigDecimal("20")));

        assertThat(response.target()).isEqualByComparingTo("20");
        assertThat(response.current()).isEqualByComparingTo("5");
        assertThat(response.percent()).isEqualTo(25);
    }

    @Test
    void alteraMetaExistenteSemCriarOutra() {
        Goal existing = new Goal(new User("Corredor"), GoalType.MONTHLY_RUNS, new BigDecimal("8"));
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(goalRepository.findByUserIdAndType(USER_ID, GoalType.MONTHLY_RUNS)).thenReturn(Optional.of(existing));
        when(goalRepository.save(existing)).thenReturn(existing);
        when(preferencesService.weekStartsOn()).thenReturn(DayOfWeek.MONDAY);
        when(runRepository.findByUserIdAndRunDateBetweenOrderByRunDateAscIdAsc(USER_ID,
                LocalDate.parse("2026-11-01"), LocalDate.parse("2026-11-18"))).thenReturn(List.of());

        GoalResponse response = goalService.upsert(GoalType.MONTHLY_RUNS, new GoalRequest(new BigDecimal("10")));

        assertThat(existing.getTargetValue()).isEqualByComparingTo("10");
        assertThat(response.percent()).isZero();
    }

    @Test
    void excluirMetaInexistenteLancaNaoEncontrado() {
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(goalRepository.findByUserIdAndType(USER_ID, GoalType.WEEKLY_RUNS)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> goalService.delete(GoalType.WEEKLY_RUNS))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
