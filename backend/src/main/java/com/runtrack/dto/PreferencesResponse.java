package com.runtrack.dto;

import com.runtrack.entity.UserPreferences;

import java.time.DayOfWeek;
import java.util.List;

public record PreferencesResponse(DayOfWeek weekStartsOn, List<DayOfWeek> runDays, boolean showHabitualDays,
                                  Long defaultLocationId) {

    public static PreferencesResponse from(UserPreferences preferences) {
        return new PreferencesResponse(preferences.getWeekStartsOn(),
                preferences.getRunDays().stream().sorted().toList(),
                preferences.isShowHabitualDays(), preferences.getDefaultLocationId());
    }
}
