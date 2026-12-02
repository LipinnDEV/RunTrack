package com.runtrack.dto;

import jakarta.validation.constraints.NotNull;

import java.time.DayOfWeek;
import java.util.List;

public record PreferencesRequest(
        @NotNull(message = "Informe o primeiro dia da semana") DayOfWeek weekStartsOn,
        @NotNull(message = "Informe os dias de corrida") List<DayOfWeek> runDays,
        @NotNull(message = "Informe se os dias habituais aparecem no calendário") Boolean showHabitualDays,
        Long defaultLocationId) {
}
