package com.runtrack.dto;

import java.time.LocalDate;

public record RunSearchCriteria(String search, Long locationId, LocalDate from, LocalDate to,
                                boolean ascending, int page, int size) {
}
