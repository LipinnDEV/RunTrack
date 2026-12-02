package com.runtrack.repository;

import com.runtrack.entity.Run;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;

public final class RunSpecifications {

    private static final char LIKE_ESCAPE = '!';

    private RunSpecifications() {
    }

    public static Specification<Run> ofUser(Long userId) {
        return (root, query, cb) -> cb.equal(root.get("user").get("id"), userId);
    }

    public static Specification<Run> atLocation(Long locationId) {
        if (locationId == null) {
            return unrestricted();
        }
        return (root, query, cb) -> cb.equal(root.get("location").get("id"), locationId);
    }

    public static Specification<Run> onOrAfter(LocalDate from) {
        if (from == null) {
            return unrestricted();
        }
        return (root, query, cb) -> cb.greaterThanOrEqualTo(root.<LocalDate>get("runDate"), from);
    }

    public static Specification<Run> onOrBefore(LocalDate to) {
        if (to == null) {
            return unrestricted();
        }
        return (root, query, cb) -> cb.lessThanOrEqualTo(root.<LocalDate>get("runDate"), to);
    }

    /** Busca livre (sem diferenciar maiusculas) nas observacoes e no nome do local. */
    public static Specification<Run> matchingText(String text) {
        if (text == null || text.isBlank()) {
            return unrestricted();
        }
        String pattern = "%" + escapeLike(text.strip().toLowerCase()) + "%";
        return (root, query, cb) -> cb.or(
                cb.like(cb.lower(root.<String>get("notes")), pattern, LIKE_ESCAPE),
                cb.like(cb.lower(root.get("location").<String>get("name")), pattern, LIKE_ESCAPE));
    }

    private static Specification<Run> unrestricted() {
        return (root, query, cb) -> cb.conjunction();
    }

    private static String escapeLike(String value) {
        return value.replace("!", "!!").replace("%", "!%").replace("_", "!_");
    }
}
