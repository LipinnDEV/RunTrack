package com.runtrack.dto;

import com.runtrack.entity.RouteType;
import com.runtrack.validation.PlausiblePace;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

@PlausiblePace
public record RunRequest(
        @NotNull(message = "Informe a data da corrida")
        @PastOrPresent(message = "A data da corrida não pode estar no futuro")
        LocalDate date,

        @NotNull(message = "Selecione o local da corrida")
        Long locationId,

        @NotNull(message = "Informe a distância")
        @DecimalMin(value = "0.0", inclusive = false, message = "A distância deve ser maior que zero")
        @DecimalMax(value = "500.0", message = "A distância máxima permitida é 500 km")
        @Digits(integer = 3, fraction = 3, message = "A distância aceita até 3 casas decimais")
        BigDecimal distanceKm,

        @NotNull(message = "Informe a duração")
        @Positive(message = "A duração deve ser maior que zero")
        @Max(value = 172800, message = "A duração máxima permitida é de 48 horas")
        Integer durationSeconds,

        @NotNull(message = "Selecione o tipo de percurso")
        RouteType routeType,

        @Size(max = 1000, message = "As observações aceitam até 1000 caracteres")
        String notes) {
}
