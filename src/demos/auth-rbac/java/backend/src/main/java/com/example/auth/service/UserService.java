package com.example.auth.service;

import com.example.auth.dto.UserResponse;
import com.example.auth.exception.HttpError;
import com.example.auth.model.Role;
import com.example.auth.model.User;
import com.example.auth.repository.UserRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** User management. Who may call these is decided in SecurityConfig; here are the business rules. */
@Service
@Transactional
public class UserService {

    private final UserRepository users;

    public UserService(UserRepository users) {
        this.users = users;
    }

    /** READ: every user, newest first. */
    @Transactional(readOnly = true)
    public List<UserResponse> listUsers() {
        return users.findAllByOrderByCreatedAtDesc().stream().map(UserResponse::from).toList();
    }

    /** UPDATE ROLE: admins can't change their own role, so there is always at least one admin. */
    public UserResponse changeRole(UUID actorId, UUID userId, String roleValue) {
        Role role = Role.from(roleValue)
                .orElseThrow(() -> new HttpError(HttpStatus.BAD_REQUEST, "Role must be user, manager or admin."));
        if (actorId.equals(userId)) {
            throw new HttpError(HttpStatus.FORBIDDEN, "You cannot change your own role.");
        }
        User user = getUser(userId);
        user.setRole(role); // JPA writes the change when the transaction ends
        return UserResponse.from(user);
    }

    /** DELETE: admins can't delete themselves. */
    public void deleteUser(UUID actorId, UUID userId) {
        if (actorId.equals(userId)) {
            throw new HttpError(HttpStatus.FORBIDDEN, "You cannot delete your own account here.");
        }
        users.delete(getUser(userId));
    }

    private User getUser(UUID id) {
        return users.findById(id).orElseThrow(() -> new HttpError(HttpStatus.NOT_FOUND, "User not found."));
    }
}
