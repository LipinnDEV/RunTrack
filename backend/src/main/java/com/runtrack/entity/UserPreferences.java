package com.runtrack.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.DayOfWeek;
import java.util.EnumSet;
import java.util.Set;

@Entity
@Table(name = "user_preferences")
public class UserPreferences {

    @Id
    @Column(name = "user_id")
    private Long userId;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "week_starts_on", nullable = false, length = 10)
    private DayOfWeek weekStartsOn;

    @Convert(converter = DayOfWeekSetConverter.class)
    @Column(name = "run_days", nullable = false, length = 80)
    private Set<DayOfWeek> runDays;

    @Column(name = "show_habitual_days", nullable = false)
    private boolean showHabitualDays;

    @Column(name = "default_location_id")
    private Long defaultLocationId;

    protected UserPreferences() {
    }

    public static UserPreferences defaultsFor(Long userId) {
        UserPreferences preferences = new UserPreferences();
        preferences.userId = userId;
        preferences.update(DayOfWeek.MONDAY, EnumSet.noneOf(DayOfWeek.class), true, null);
        return preferences;
    }

    /** Sempre troca o conjunto inteiro (nunca altera em lugar), para o Hibernate detectar a mudanca. */
    public void update(DayOfWeek weekStartsOn, Set<DayOfWeek> runDays, boolean showHabitualDays,
                       Long defaultLocationId) {
        this.weekStartsOn = weekStartsOn;
        this.runDays = runDays;
        this.showHabitualDays = showHabitualDays;
        this.defaultLocationId = defaultLocationId;
    }

    public Long getUserId() {
        return userId;
    }

    public DayOfWeek getWeekStartsOn() {
        return weekStartsOn;
    }

    public Set<DayOfWeek> getRunDays() {
        return runDays;
    }

    public boolean isShowHabitualDays() {
        return showHabitualDays;
    }

    public Long getDefaultLocationId() {
        return defaultLocationId;
    }
}
