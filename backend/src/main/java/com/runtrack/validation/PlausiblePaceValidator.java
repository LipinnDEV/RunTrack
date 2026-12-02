package com.runtrack.validation;

import com.runtrack.dto.RunRequest;
import com.runtrack.util.PaceCalculator;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class PlausiblePaceValidator implements ConstraintValidator<PlausiblePace, RunRequest> {

    static final int MIN_SECONDS_PER_KM = 120;
    static final int MAX_SECONDS_PER_KM = 1800;

    @Override
    public boolean isValid(RunRequest request, ConstraintValidatorContext context) {
        if (request == null
                || request.distanceKm() == null || request.distanceKm().signum() <= 0
                || request.durationSeconds() == null || request.durationSeconds() <= 0) {
            return true; // os campos ausentes ou invalidos ja sao reportados pelas demais restricoes
        }

        int pace = PaceCalculator.secondsPerKm(request.distanceKm(), request.durationSeconds());
        if (pace >= MIN_SECONDS_PER_KM && pace <= MAX_SECONDS_PER_KM) {
            return true;
        }

        context.disableDefaultConstraintViolation();
        context.buildConstraintViolationWithTemplate(
                        "Esses valores resultam em um pace de " + format(pace)
                                + " min/km, fora do intervalo plausível (2:00 a 30:00). Confira distância e duração.")
                .addPropertyNode("durationSeconds")
                .addConstraintViolation();
        return false;
    }

    private static String format(int secondsPerKm) {
        return secondsPerKm / 60 + ":" + String.format("%02d", secondsPerKm % 60);
    }
}
