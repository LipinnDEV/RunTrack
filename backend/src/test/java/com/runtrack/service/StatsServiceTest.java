package com.runtrack.service;

import com.runtrack.dto.StatsSummaryResponse;
import com.runtrack.entity.Location;
import com.runtrack.entity.RouteType;
import com.runtrack.entity.Run;
import com.runtrack.entity.User;
import com.runtrack.exception.BusinessRuleException;
import com.runtrack.repository.RunRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StatsServiceTest {

    @Mock
    private RunRepository runRepository;
    @Mock
    private CurrentUserProvider currentUser;
    @InjectMocks
    private StatsService statsService;

    @Test
    void rejeitaPeriodoComDataInicialPosteriorAFinal() {
        assertThatThrownBy(() -> statsService.summary(LocalDate.parse("2026-11-20"), LocalDate.parse("2026-11-01")))
                .isInstanceOf(BusinessRuleException.class);
    }

    @Test
    void resumeSomenteAsCorridasDoPeriodo() {
        User user = new User("Corredor");
        Location location = new Location(user, "Rua");
        LocalDate from = LocalDate.parse("2026-11-01");
        LocalDate to = LocalDate.parse("2026-11-30");
        when(currentUser.currentUserId()).thenReturn(1L);
        when(runRepository.findByUserIdAndRunDateBetweenOrderByRunDateAscIdAsc(1L, from, to)).thenReturn(List.of(
                new Run(user, location, LocalDate.parse("2026-11-02"), new BigDecimal("5"), 1800, RouteType.ASPHALT, null),
                new Run(user, location, LocalDate.parse("2026-11-04"), new BigDecimal("10"), 3000, RouteType.ASPHALT, null)));

        StatsSummaryResponse summary = statsService.summary(from, to);

        assertThat(summary.runCount()).isEqualTo(2);
        assertThat(summary.totalDistanceKm()).isEqualByComparingTo("15");
        assertThat(summary.averagePaceSecondsPerKm()).isEqualTo(320);
        assertThat(summary.longestRunKm()).isEqualByComparingTo("10");
    }
}
