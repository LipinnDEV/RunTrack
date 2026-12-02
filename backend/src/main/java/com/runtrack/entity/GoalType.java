package com.runtrack.entity;

public enum GoalType {
    WEEKLY_DISTANCE_KM(true, true),
    WEEKLY_RUNS(true, false),
    MONTHLY_DISTANCE_KM(false, true),
    MONTHLY_RUNS(false, false);

    private final boolean weekly;
    private final boolean distance;

    GoalType(boolean weekly, boolean distance) {
        this.weekly = weekly;
        this.distance = distance;
    }

    public boolean isWeekly() {
        return weekly;
    }

    /** Meta medida em quilometros (as demais contam corridas). */
    public boolean isDistance() {
        return distance;
    }
}
