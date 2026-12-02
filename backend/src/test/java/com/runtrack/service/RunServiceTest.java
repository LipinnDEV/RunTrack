package com.runtrack.service;

import com.runtrack.dto.RunRequest;
import com.runtrack.dto.RunResponse;
import com.runtrack.dto.RunSearchCriteria;
import com.runtrack.entity.Location;
import com.runtrack.entity.RouteType;
import com.runtrack.entity.Run;
import com.runtrack.entity.User;
import com.runtrack.exception.BusinessRuleException;
import com.runtrack.exception.ResourceNotFoundException;
import com.runtrack.repository.LocationRepository;
import com.runtrack.repository.RunRepository;
import com.runtrack.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RunServiceTest {

    private static final Long USER_ID = 1L;

    @Mock
    private RunRepository runRepository;
    @Mock
    private LocationRepository locationRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private CurrentUserProvider currentUser;
    @InjectMocks
    private RunService runService;

    private final User user = new User("Corredor");
    private final Location location = new Location(user, "Parque Ramiro Ruediger");

    private RunRequest request(Long locationId, String notes) {
        return new RunRequest(LocalDate.now(), locationId, new BigDecimal("5"), 1800, RouteType.ASPHALT, notes);
    }

    @Test
    void criaCorridaDoUsuarioAtualComPaceCalculadoENotasNormalizadas() {
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(locationRepository.findByIdAndUserId(10L, USER_ID)).thenReturn(Optional.of(location));
        when(userRepository.getReferenceById(USER_ID)).thenReturn(user);
        when(runRepository.save(any(Run.class))).thenAnswer(invocation -> invocation.getArgument(0));

        RunResponse response = runService.create(request(10L, "  Treino leve  "));

        ArgumentCaptor<Run> saved = ArgumentCaptor.forClass(Run.class);
        verify(runRepository).save(saved.capture());
        assertThat(saved.getValue().getUser()).isSameAs(user);
        assertThat(saved.getValue().getNotes()).isEqualTo("Treino leve");
        assertThat(response.paceSecondsPerKm()).isEqualTo(360);
        assertThat(response.location().name()).isEqualTo("Parque Ramiro Ruediger");
    }

    @Test
    void notasEmBrancoViramNulas() {
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(locationRepository.findByIdAndUserId(10L, USER_ID)).thenReturn(Optional.of(location));
        when(userRepository.getReferenceById(USER_ID)).thenReturn(user);
        when(runRepository.save(any(Run.class))).thenAnswer(invocation -> invocation.getArgument(0));

        assertThat(runService.create(request(10L, "   ")).notes()).isNull();
    }

    @Test
    void naoCriaCorridaEmLocalQueNaoPertenceAoUsuario() {
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(locationRepository.findByIdAndUserId(99L, USER_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> runService.create(request(99L, null)))
                .isInstanceOf(BusinessRuleException.class);
        verify(runRepository, never()).save(any());
    }

    @Test
    void atualizaCorridaExistente() {
        Run existing = new Run(user, location, LocalDate.now().minusDays(3), new BigDecimal("4"),
                1500, RouteType.TRACK, null);
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(runRepository.findByIdAndUserId(5L, USER_ID)).thenReturn(Optional.of(existing));
        when(locationRepository.findByIdAndUserId(10L, USER_ID)).thenReturn(Optional.of(location));
        when(runRepository.save(existing)).thenReturn(existing);

        RunResponse response = runService.update(5L, request(10L, null));

        assertThat(response.distanceKm()).isEqualByComparingTo("5");
        assertThat(response.durationSeconds()).isEqualTo(1800);
        assertThat(response.routeType()).isEqualTo(RouteType.ASPHALT);
        assertThat(response.paceSecondsPerKm()).isEqualTo(360);
    }

    @Test
    void excluiSomenteCorridaDoUsuario() {
        Run existing = new Run(user, location, LocalDate.now(), new BigDecimal("5"), 1800, RouteType.ASPHALT, null);
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(runRepository.findByIdAndUserId(5L, USER_ID)).thenReturn(Optional.of(existing));

        runService.delete(5L);

        verify(runRepository).delete(existing);
    }

    @Test
    void buscarCorridaInexistenteLancaNaoEncontrado() {
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(runRepository.findByIdAndUserId(404L, USER_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> runService.get(404L)).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void buscaRejeitaPeriodoInvertido() {
        RunSearchCriteria criteria = new RunSearchCriteria(null, null, LocalDate.of(2026, 11, 20),
                LocalDate.of(2026, 11, 1), false, 0, 10);

        assertThatThrownBy(() -> runService.search(criteria)).isInstanceOf(BusinessRuleException.class);
    }
}
