package com.runtrack.service;

import com.runtrack.dto.PreferencesRequest;
import com.runtrack.dto.PreferencesResponse;
import com.runtrack.entity.UserPreferences;
import com.runtrack.exception.BusinessRuleException;
import com.runtrack.repository.LocationRepository;
import com.runtrack.repository.UserPreferencesRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.util.EnumSet;
import java.util.Set;

@Service
public class PreferencesService {

    private final UserPreferencesRepository preferencesRepository;
    private final LocationRepository locationRepository;
    private final CurrentUserProvider currentUser;

    public PreferencesService(UserPreferencesRepository preferencesRepository,
                              LocationRepository locationRepository, CurrentUserProvider currentUser) {
        this.preferencesRepository = preferencesRepository;
        this.locationRepository = locationRepository;
        this.currentUser = currentUser;
    }

    @Transactional
    public PreferencesResponse get() {
        Long userId = currentUser.currentUserId();
        UserPreferences preferences = preferencesRepository.findById(userId)
                .orElseGet(() -> preferencesRepository.save(UserPreferences.defaultsFor(userId)));
        return PreferencesResponse.from(preferences);
    }

    @Transactional
    public PreferencesResponse update(PreferencesRequest request) {
        Long userId = currentUser.currentUserId();
        if (request.weekStartsOn() != DayOfWeek.MONDAY && request.weekStartsOn() != DayOfWeek.SUNDAY) {
            throw new BusinessRuleException("A semana deve começar na segunda-feira ou no domingo");
        }
        Long defaultLocationId = request.defaultLocationId();
        if (defaultLocationId != null && locationRepository.findByIdAndUserId(defaultLocationId, userId).isEmpty()) {
            throw new BusinessRuleException("Local padrão não encontrado");
        }

        Set<DayOfWeek> runDays = request.runDays().isEmpty()
                ? EnumSet.noneOf(DayOfWeek.class)
                : EnumSet.copyOf(request.runDays());
        UserPreferences preferences = preferencesRepository.findById(userId)
                .orElseGet(() -> UserPreferences.defaultsFor(userId));
        preferences.update(request.weekStartsOn(), runDays, request.showHabitualDays(), defaultLocationId);
        return PreferencesResponse.from(preferencesRepository.save(preferences));
    }

    /** Primeiro dia da semana do usuario; segunda-feira se ele ainda nao tiver preferencias. */
    @Transactional(readOnly = true)
    public DayOfWeek weekStartsOn() {
        return preferencesRepository.findById(currentUser.currentUserId())
                .map(UserPreferences::getWeekStartsOn)
                .orElse(DayOfWeek.MONDAY);
    }
}
