package com.runtrack.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record GoalRequest(
        @NotNull(message = "Informe o valor da meta")
        @DecimalMin(value = "0.0", inclusive = false, message = "A meta deve ser maior que zero")
        @DecimalMax(value = "100000", message = "A meta máxima permitida é 100000")
        @Digits(integer = 6, fraction = 2, message = "A meta aceita até 2 casas decimais")
        BigDecimal target) {
}
