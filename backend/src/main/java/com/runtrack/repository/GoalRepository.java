package com.runtrack.repository;

import com.runtrack.entity.Goal;
import com.runtrack.entity.GoalType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GoalRepository extends JpaRepository<Goal, Long> {

    List<Goal> findByUserIdOrderByIdAsc(Long userId);

    Optional<Goal> findByUserIdAndType(Long userId, GoalType type);
}
