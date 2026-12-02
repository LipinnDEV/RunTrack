package com.runtrack.service;

import com.runtrack.dto.UserResponse;
import com.runtrack.dto.UserUpdateRequest;
import com.runtrack.entity.User;
import com.runtrack.exception.ResourceNotFoundException;
import com.runtrack.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final CurrentUserProvider currentUser;

    public UserService(UserRepository userRepository, CurrentUserProvider currentUser) {
        this.userRepository = userRepository;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser() {
        User user = userRepository.findById(currentUser.currentUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
        return new UserResponse(user.getId(), user.getName());
    }

    @Transactional
    public UserResponse update(UserUpdateRequest request) {
        User user = userRepository.findById(currentUser.currentUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
        user.rename(request.name().strip());
        return new UserResponse(user.getId(), user.getName());
    }
}
