package com.runtrack.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/** Barra erros de digitacao: o pace implicito por distancia e duracao precisa estar entre 2:00 e 30:00 min/km. */
@Documented
@Constraint(validatedBy = PlausiblePaceValidator.class)
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
public @interface PlausiblePace {

    String message() default "Distância e duração resultam em um pace implausível";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
