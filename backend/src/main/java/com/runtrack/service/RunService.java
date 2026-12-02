package com.runtrack.service;

import com.runtrack.dto.PageResponse;
import com.runtrack.dto.RunRequest;
import com.runtrack.dto.RunResponse;
import com.runtrack.dto.RunSearchCriteria;
import com.runtrack.entity.Location;
import com.runtrack.entity.Run;
import com.runtrack.exception.BusinessRuleException;
import com.runtrack.exception.ResourceNotFoundException;
import com.runtrack.repository.LocationRepository;
import com.runtrack.repository.RunRepository;
import com.runtrack.repository.RunSpecifications;
import com.runtrack.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
public class RunService {

    private static final int MAX_PAGE_SIZE = 100;

    private final RunRepository runRepository;
    private final LocationRepository locationRepository;
    private final UserRepository userRepository;
    private final CurrentUserProvider currentUser;

    public RunService(RunRepository runRepository, LocationRepository locationRepository,
                      UserRepository userRepository, CurrentUserProvider currentUser) {
        this.runRepository = runRepository;
        this.locationRepository = locationRepository;
        this.userRepository = userRepository;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public PageResponse<RunResponse> search(RunSearchCriteria criteria) {
        validatePeriod(criteria.from(), criteria.to());
        Long userId = currentUser.currentUserId();

        Specification<Run> specification = RunSpecifications.ofUser(userId)
                .and(RunSpecifications.atLocation(criteria.locationId()))
                .and(RunSpecifications.onOrAfter(criteria.from()))
                .and(RunSpecifications.onOrBefore(criteria.to()))
                .and(RunSpecifications.matchingText(criteria.search()));

        Sort.Direction direction = criteria.ascending() ? Sort.Direction.ASC : Sort.Direction.DESC;
        Sort sort = Sort.by(direction, "runDate").and(Sort.by(direction, "id"));
        int size = Math.min(Math.max(criteria.size(), 1), MAX_PAGE_SIZE);
        Pageable pageable = PageRequest.of(Math.max(criteria.page(), 0), size, sort);

        return PageResponse.from(runRepository.findAll(specification, pageable).map(RunResponse::from));
    }

    /** Todas as corridas de um mes civil, em ordem cronologica (usado pelo calendario). */
    @Transactional(readOnly = true)
    public List<RunResponse> listMonth(int year, int month) {
        YearMonth yearMonth;
        try {
            yearMonth = YearMonth.of(year, month);
        } catch (DateTimeException ex) {
            throw new BusinessRuleException("Mês ou ano inválido");
        }
        return runRepository.findByUserIdAndRunDateBetweenOrderByRunDateAscIdAsc(
                        currentUser.currentUserId(), yearMonth.atDay(1), yearMonth.atEndOfMonth()).stream()
                .map(RunResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public RunResponse get(Long id) {
        return RunResponse.from(findOwnedRun(id, currentUser.currentUserId()));
    }

    @Transactional
    public RunResponse create(RunRequest request) {
        Long userId = currentUser.currentUserId();
        Location location = findOwnedLocation(request.locationId(), userId);

        Run run = new Run(userRepository.getReferenceById(userId), location, request.date(),
                request.distanceKm(), request.durationSeconds(), request.routeType(),
                normalizeNotes(request.notes()));
        return RunResponse.from(runRepository.save(run));
    }

    @Transactional
    public RunResponse update(Long id, RunRequest request) {
        Long userId = currentUser.currentUserId();
        Run run = findOwnedRun(id, userId);
        Location location = findOwnedLocation(request.locationId(), userId);

        run.update(location, request.date(), request.distanceKm(), request.durationSeconds(),
                request.routeType(), normalizeNotes(request.notes()));
        return RunResponse.from(runRepository.save(run));
    }

    @Transactional
    public void delete(Long id) {
        runRepository.delete(findOwnedRun(id, currentUser.currentUserId()));
    }

    private Run findOwnedRun(Long id, Long userId) {
        return runRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Corrida não encontrada"));
    }

    private Location findOwnedLocation(Long id, Long userId) {
        return locationRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new BusinessRuleException("Local não encontrado"));
    }

    private static void validatePeriod(LocalDate from, LocalDate to) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new BusinessRuleException("A data inicial não pode ser posterior à data final");
        }
    }

    private static String normalizeNotes(String notes) {
        if (notes == null) {
            return null;
        }
        String trimmed = notes.strip();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
