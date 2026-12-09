
package com.carsos.carsos.service;

import com.carsos.carsos.config.TokenService;
import com.carsos.carsos.dto.Dtos.*;
import com.carsos.carsos.exception.ApiException;
import com.carsos.carsos.model.Role;
import com.carsos.carsos.model.User;
import com.carsos.carsos.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class AuthService {

    private final UserRepository users;
    private final TokenService tokens;

    public AuthService(UserRepository users, TokenService tokens) {
        this.users = users;
        this.tokens = tokens;
    }

    public AuthResponse register(RegisterRequest r) {
        if (users.existsByEmail(r.email()))
            throw new ApiException(HttpStatus.CONFLICT, "Email already registered");

        User u = new User();
        u.setFullName(r.fullName());
        u.setEmail(r.email());
        u.setPhone(r.phone());
        u.setPasswordHash(r.password());
        u.setRole(Role.CUSTOMER);          // التسجيل للعملاء بس
        u.setCreatedAt(LocalDateTime.now());
        users.save(u);

        return new AuthResponse(tokens.generate(u), u.getRole().name());
    }

    public AuthResponse login(LoginRequest r) {
        User u = users.findByEmail(r.email())
                .filter(x -> r.password().equals(x.getPasswordHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        return new AuthResponse(tokens.generate(u), u.getRole().name());
    }
}
