package com.runtrack.dto;

import com.runtrack.entity.Location;

public record LocationResponse(Long id, String name) {

    public static LocationResponse from(Location location) {
        return new LocationResponse(location.getId(), location.getName());
    }
}
