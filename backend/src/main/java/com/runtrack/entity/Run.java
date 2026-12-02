package com.runtrack.entity;

import com.runtrack.util.PaceCalculator;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "runs")
public class Run {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, updatable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "location_id", nullable = false)
    private Location location;

    @Column(name = "run_date", nullable = false)
    private LocalDate runDate;

    @Column(name = "distance_km", nullable = false, precision = 6, scale = 3)
    private BigDecimal distanceKm;

    @Column(name = "duration_seconds", nullable = false)
    private int durationSeconds;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "route_type", nullable = false, length = 20)
    private RouteType routeType;

    @Column(length = 1000)
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Run() {
    }

    public Run(User user, Location location, LocalDate runDate, BigDecimal distanceKm,
               int durationSeconds, RouteType routeType, String notes) {
        this.user = user;
        this.location = location;
        this.runDate = runDate;
        this.distanceKm = distanceKm;
        this.durationSeconds = durationSeconds;
        this.routeType = routeType;
        this.notes = notes;
    }

    public void update(Location location, LocalDate runDate, BigDecimal distanceKm,
                       int durationSeconds, RouteType routeType, String notes) {
        this.location = location;
        this.runDate = runDate;
        this.distanceKm = distanceKm;
        this.durationSeconds = durationSeconds;
        this.routeType = routeType;
        this.notes = notes;
        this.updatedAt = Instant.now();
    }

    public int paceSecondsPerKm() {
        return PaceCalculator.secondsPerKm(distanceKm, durationSeconds);
    }

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public Location getLocation() {
        return location;
    }

    public LocalDate getRunDate() {
        return runDate;
    }

    public BigDecimal getDistanceKm() {
        return distanceKm;
    }

    public int getDurationSeconds() {
        return durationSeconds;
    }

    public RouteType getRouteType() {
        return routeType;
    }

    public String getNotes() {
        return notes;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
