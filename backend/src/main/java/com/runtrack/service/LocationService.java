package com.runtrack.service;

import com.runtrack.dto.LocationRequest;
import com.runtrack.dto.LocationResponse;
import com.runtrack.entity.Location;
import com.runtrack.exception.BusinessRuleException;
import com.runtrack.exception.ResourceNotFoundException;
import com.runtrack.repository.LocationRepository;
import com.runtrack.repository.RunRepository;
import com.runtrack.repository.UserPreferencesRepository;
import com.runtrack.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LocationService {

    private final LocationRepository locationRepository;
    private final RunRepository runRepository;
    private final UserRepository userRepository;
    private final UserPreferencesRepository preferencesRepository;
    private final CurrentUserProvider currentUser;

    public LocationService(LocationRepository locationRepository, RunRepository runRepository,
                           UserRepository userRepository, UserPreferencesRepository preferencesRepository,
                           CurrentUserProvider currentUser) {
        this.locationRepository = locationRepository;
        this.runRepository = runRepository;
        this.userRepository = userRepository;
        this.preferencesRepository = preferencesRepository;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public List<LocationResponse> list() {
        return locationRepository.findByUserIdOrderByIdAsc(currentUser.currentUserId()).stream()
                .map(LocationResponse::from)
                .toList();
    }

    @Transactional
    public LocationResponse create(LocationRequest request) {
        Long userId = currentUser.currentUserId();
        String name = request.name().strip();
        if (locationRepository.existsByUserIdAndNameIgnoreCase(userId, name)) {
            throw new BusinessRuleException("Já existe um local com esse nome");
        }
        Location location = new Location(userRepository.getReferenceById(userId), name);
        return LocationResponse.from(locationRepository.save(location));
    }

    @Transactional
    public LocationResponse rename(Long id, LocationRequest request) {
        Long userId = currentUser.currentUserId();
        Location location = findOwned(id, userId);
        String name = request.name().strip();
        if (locationRepository.existsByUserIdAndNameIgnoreCaseAndIdNot(userId, name, id)) {
            throw new BusinessRuleException("Já existe um local com esse nome");
        }
        location.rename(name);
        return LocationResponse.from(locationRepository.save(location));
    }

    @Transactional
    public void delete(Long id) {
        Long userId = currentUser.currentUserId();
        Location location = findOwned(id, userId);
        if (runRepository.existsByLocationId(id)) {
            throw new BusinessRuleException("Não é possível excluir: há corridas registradas neste local");
        }
        if (locationRepository.countByUserId(userId) <= 1) {
            throw new BusinessRuleException("Mantenha ao menos um local cadastrado");
        }
        preferencesRepository.clearDefaultLocation(userId, id);
        locationRepository.delete(location);
    }

    private Location findOwned(Long id, Long userId) {
        return locationRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Local não encontrado"));
    }
}
