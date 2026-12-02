package com.runtrack.repository;

import com.runtrack.entity.Run;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface RunRepository extends JpaRepository<Run, Long>, JpaSpecificationExecutor<Run> {

    @Override
    @EntityGraph(attributePaths = "location")
    Page<Run> findAll(Specification<Run> specification, Pageable pageable);

    @EntityGraph(attributePaths = "location")
    Optional<Run> findByIdAndUserId(Long id, Long userId);

    @EntityGraph(attributePaths = "location")
    List<Run> findByUserIdOrderByRunDateAscIdAsc(Long userId);

    @EntityGraph(attributePaths = "location")
    List<Run> findByUserIdAndRunDateBetweenOrderByRunDateAscIdAsc(Long userId, LocalDate from, LocalDate to);

    boolean existsByLocationId(Long locationId);
}
