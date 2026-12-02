package com.runtrack.service;

import com.runtrack.dto.LocationRequest;
import com.runtrack.entity.Location;
import com.runtrack.entity.User;
import com.runtrack.exception.BusinessRuleException;
import com.runtrack.repository.LocationRepository;
import com.runtrack.repository.RunRepository;
import com.runtrack.repository.UserPreferencesRepository;
import com.runtrack.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LocationServiceTest {

    private static final Long USER_ID = 1L;

    @Mock
    private LocationRepository locationRepository;
    @Mock
    private RunRepository runRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private UserPreferencesRepository preferencesRepository;
    @Mock
    private CurrentUserProvider currentUser;
    @InjectMocks
    private LocationService locationService;

    private final Location location = new Location(new User("Corredor"), "Parque Ramiro Ruediger");

    @Test
    void naoCriaLocalComNomeJaExistente() {
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(locationRepository.existsByUserIdAndNameIgnoreCase(USER_ID, "Rua")).thenReturn(true);

        assertThatThrownBy(() -> locationService.create(new LocationRequest("  Rua ")))
                .isInstanceOf(BusinessRuleException.class);
        verify(locationRepository, never()).save(any());
    }

    @Test
    void naoExcluiLocalComCorridasRegistradas() {
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(locationRepository.findByIdAndUserId(5L, USER_ID)).thenReturn(Optional.of(location));
        when(runRepository.existsByLocationId(5L)).thenReturn(true);

        assertThatThrownBy(() -> locationService.delete(5L)).isInstanceOf(BusinessRuleException.class);
        verify(locationRepository, never()).delete(any());
    }

    @Test
    void naoExcluiOUltimoLocal() {
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(locationRepository.findByIdAndUserId(5L, USER_ID)).thenReturn(Optional.of(location));
        when(runRepository.existsByLocationId(5L)).thenReturn(false);
        when(locationRepository.countByUserId(USER_ID)).thenReturn(1L);

        assertThatThrownBy(() -> locationService.delete(5L)).isInstanceOf(BusinessRuleException.class);
    }

    @Test
    void excluiLocalLimpandoOLocalPadraoDasPreferencias() {
        when(currentUser.currentUserId()).thenReturn(USER_ID);
        when(locationRepository.findByIdAndUserId(5L, USER_ID)).thenReturn(Optional.of(location));
        when(runRepository.existsByLocationId(5L)).thenReturn(false);
        when(locationRepository.countByUserId(USER_ID)).thenReturn(3L);

        locationService.delete(5L);

        verify(preferencesRepository).clearDefaultLocation(USER_ID, 5L);
        verify(locationRepository).delete(location);
    }
}
