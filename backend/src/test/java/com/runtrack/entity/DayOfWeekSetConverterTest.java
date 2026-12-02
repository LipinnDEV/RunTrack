package com.runtrack.entity;

import org.junit.jupiter.api.Test;

import java.time.DayOfWeek;
import java.util.EnumSet;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class DayOfWeekSetConverterTest {

    private final DayOfWeekSetConverter converter = new DayOfWeekSetConverter();

    @Test
    void gravaOsDiasOrdenadosSeparadosPorVirgula() {
        Set<DayOfWeek> days = EnumSet.of(DayOfWeek.FRIDAY, DayOfWeek.MONDAY, DayOfWeek.WEDNESDAY);

        assertThat(converter.convertToDatabaseColumn(days)).isEqualTo("MONDAY,WEDNESDAY,FRIDAY");
    }

    @Test
    void conjuntoVazioOuNuloViraTextoVazio() {
        assertThat(converter.convertToDatabaseColumn(EnumSet.noneOf(DayOfWeek.class))).isEmpty();
        assertThat(converter.convertToDatabaseColumn(null)).isEmpty();
    }

    @Test
    void leOsDiasDeVoltaIgnorandoEspacos() {
        assertThat(converter.convertToEntityAttribute("MONDAY, SATURDAY"))
                .containsExactlyInAnyOrder(DayOfWeek.MONDAY, DayOfWeek.SATURDAY);
    }

    @Test
    void textoVazioOuNuloViraConjuntoVazio() {
        assertThat(converter.convertToEntityAttribute("")).isEmpty();
        assertThat(converter.convertToEntityAttribute(null)).isEmpty();
    }
}
