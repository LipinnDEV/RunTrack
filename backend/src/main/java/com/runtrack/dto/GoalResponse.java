package com.runtrack.dto;

import com.runtrack.entity.GoalType;

import java.math.BigDecimal;
import java.time.LocalDate;

/** "current" e "target" estao em km nas metas de distancia e em numero de corridas nas demais. */
public record GoalResponse(GoalType type, BigDecimal target, BigDecimal current, int percent,
                           LocalDate periodStart, LocalDate periodEnd) {
}
