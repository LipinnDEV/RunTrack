package com.runtrack.util;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PaceCalculatorTest {

    @Test
    void cincoKmEmTrintaMinutosDaSeisMinutosPorKm() {
        assertThat(PaceCalculator.secondsPerKm(new BigDecimal("5"), 1800)).isEqualTo(360);
    }

    @ParameterizedTest(name = "{0} km em {1} s -> {2} s/km")
    @CsvSource({
            "5.23, 1872, 358",
            "4.5, 1650, 367",
            "3.333, 1200, 360",
            "0.5, 150, 300",
            "10, 3600, 360",
            "2, 719, 360",
            "2, 717, 359"
    })
    void calculaComValoresDecimaisEArredondaAoSegundo(String distanceKm, int durationSeconds, int expected) {
        assertThat(PaceCalculator.secondsPerKm(new BigDecimal(distanceKm), durationSeconds)).isEqualTo(expected);
    }

    @Test
    void rejeitaDistanciaNulaZeroOuNegativa() {
        assertThatThrownBy(() -> PaceCalculator.secondsPerKm(null, 1800))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> PaceCalculator.secondsPerKm(BigDecimal.ZERO, 1800))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> PaceCalculator.secondsPerKm(new BigDecimal("-1"), 1800))
                .isInstanceOf(IllegalArgumentException.class);
    }

            @Test
    void rejeitaDuracaoZeroOuNegativa() {
        assertThatThrownBy(() -> PaceCalculator.secondsPerKm(new BigDecimal("5"), 0))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> PaceCalculator.secondsPerKm(new BigDecimal("5"), -30))
                .isInstanceOf(IllegalArgumentException.class);
    }
}
