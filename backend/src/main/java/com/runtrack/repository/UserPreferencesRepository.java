package com.runtrack.repository;

import com.runtrack.entity.UserPreferences;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserPreferencesRepository extends JpaRepository<UserPreferences, Long> {

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update UserPreferences p set p.defaultLocationId = null "
            + "where p.userId = :userId and p.defaultLocationId = :locationId")
    void clearDefaultLocation(@Param("userId") Long userId, @Param("locationId") Long locationId);
}
