package com.runtrack.validation;

import com.runtrack.dto.RunRequest;
import com.runtrack.entity.RouteType;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class RunRequestValidationTest {

    private static Validator validator;

    @BeforeAll
    static void createValidator() {
        validator = Validation.buildDefaultValidatorFactory().getValidator();
    }

    private static RunRequest request(LocalDate date, String distanceKm, Integer durationSeconds) {
        return new RunRequest(date, 1L, distanceKm == null ? null : new BigDecimal(distanceKm),
                durationSeconds, RouteType.ASPHALT, null);
    }

    private static List<String> invalidFields(RunRequest request) {
        return validator.validate(request).stream()
                .map(ConstraintViolation::getPropertyPath)
                .map(Object::toString)
                .toList();
    }

    @Test
    void aceitaCorridaValida() {
        assertThat(validator.validate(request(LocalDate.now(), "5.0", 1800))).isEmpty();
    }

    @Test
    void rejeitaDistanciaZeroOuAusente() {
        assertThat(invalidFields(request(LocalDate.now(), "0", 1800))).contains("distanceKm");
        assertThat(invalidFields(request(LocalDate.now(), null, 1800))).contains("distanceKm");
    }

    @Test
    void rejeitaDuracaoZeroOuAusente() {
        assertThat(invalidFields(request(LocalDate.now(), "5", 0))).contains("durationSeconds");
        assertThat(invalidFields(request(LocalDate.now(), "5", null))).contains("durationSeconds");
    }

    @Test
    void rejeitaDataNoFuturoOuAusente() {
        assertThat(invalidFields(request(LocalDate.now().plusDays(1), "5", 1800))).contains("date");
        assertThat(invalidFields(request(null, "5", 1800))).contains("date");
    }

    @Test
    void rejeitaPaceImplausivel() {
        assertThat(invalidFields(request(LocalDate.now(), "5", 60))).contains("durationSeconds");
        assertThat(invalidFields(request(LocalDate.now(), "1", 7200))).contains("durationSeconds");
    }

    @Test
    void aceitaPacesNosLimitesDoIntervalo() {
        assertThat(validator.validate(request(LocalDate.now(), "5", 600))).isEmpty();
        assertThat(validator.validate(request(LocalDate.now(), "1", 1800))).isEmpty();
    }
}
