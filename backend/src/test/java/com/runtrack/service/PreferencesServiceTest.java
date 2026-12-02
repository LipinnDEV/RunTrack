package com.runtrack.service;

import com.runtrack.dto.PreferencesRequest;
import com.runtrack.dto.PreferencesResponse;
import com.runtrack.entity.Location;
import com.runtrack.entity.User;
import com.runtrack.entity.UserPreferences;
import com.runtrack.exception.BusinessRuleException;
import com.runtrack.repository.LocationRepository;
import com.runtrack.repository.UserPreferencesRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.DayOfWeek;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PreferencesServiceTest {

    private static final Long USER_ID = 1L;

    @Mock
    private UserPreferencesRepository preferencesRepository;
    @Mock
    private LocationRepository locationRepository;
    @Mock
    private CurrentUserProvider currentUser;
    @InjectMocks
    private PreferencesService preferencesService;

    @Test
    void rejeitaPrimeiroDiaDaSemanaQueNaoSejaSegundaOuDomingo() {
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        PreferencesRequest request = new PreferencesRequest(DayOfWeek.WEDNESDAY, List.of(), true, null);

        assertThatThrownBy(() -> preferencesService.update(request)).isInstanceOf(BusinessRuleException.class);
    }

    @Test
    void rejeitaLocalPadraoQueNaoPertenceAoUsuario() {
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(locationRepository.findByIdAndUserId(99L, USER_ID)).thenReturn(Optional.empty());
        PreferencesRequest request = new PreferencesRequest(DayOfWeek.MONDAY, List.of(), true, 99L);

        assertThatThrownBy(() -> preferencesService.update(request)).isInstanceOf(BusinessRuleException.class);
    }

    @Test
    void salvaPreferenciasValidasOrdenandoOsDias() {
        User user = new User("Corredor");
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(locationRepository.findByIdAndUserId(1L, USER_ID)).thenReturn(Optional.of(new Location(user, "Rua")));
        when(preferencesRepository.findById(USER_ID)).thenReturn(Optional.empty());
        when(preferencesRepository.save(any(UserPreferences.class))).thenAnswer(invocation -> invocation.getArgument(0));
        PreferencesRequest request = new PreferencesRequest(DayOfWeek.SUNDAY,
                List.of(DayOfWeek.FRIDAY, DayOfWeek.MONDAY), false, 1L);

        PreferencesResponse response = preferencesService.update(request);

        assertThat(response.weekStartsOn()).isEqualTo(DayOfWeek.SUNDAY);
        assertThat(response.runDays()).containsExactly(DayOfWeek.MONDAY, DayOfWeek.FRIDAY);
        assertThat(response.showHabitualDays()).isFalse();
        assertThat(response.defaultLocationId()).isEqualTo(1L);
    }

    @Test
    void semPreferenciasSalvasASemanaComecaNaSegunda() {
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(preferencesRepository.findById(USER_ID)).thenReturn(Optional.empty());

        assertThat(preferencesService.weekStartsOn()).isEqualTo(DayOfWeek.MONDAY);
    }
}
