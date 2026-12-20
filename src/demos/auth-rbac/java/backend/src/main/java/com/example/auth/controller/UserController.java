package com.example.auth.controller;

import com.example.auth.dto.RoleRequest;
import com.example.auth.dto.UserResponse;
import com.example.auth.model.User;
import com.example.auth.service.UserService;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** /api/users: SecurityConfig has already checked the permission before any method here runs. */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<UserResponse> list() {
        return userService.listUsers();
    }

    @PatchMapping("/{id}/role")
    public UserResponse updateRole(@AuthenticationPrincipal User actor, @PathVariable UUID id,
            @RequestBody RoleRequest request) {
        return userService.changeRole(actor.getId(), id, request.role());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal User actor, @PathVariable UUID id) {
        userService.deleteUser(actor.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
