package com.runtrack.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class DefaultUserProvider implements CurrentUserProvider {

    private final Long userId;

    public DefaultUserProvider(@Value("${runtrack.default-user-id}") Long userId) {
        this.userId = userId;
    }

    @Override
    public Long currentUserId() {
        return userId;
    }
}
