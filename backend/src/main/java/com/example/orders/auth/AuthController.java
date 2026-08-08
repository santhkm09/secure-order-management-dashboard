package com.example.orders.auth;

import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private final AuthService service;

    public AuthController(AuthService service) {
        this.service = service;
    }

    @PostMapping("/register")
    ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest r) {
        log.info("Register attempt for email domain: {}", emailDomain(r.email()));
        AuthResponse response = service.register(r);
        log.info("Register successful, role={}", response.role());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    AuthResponse login(@Valid @RequestBody LoginRequest r) {
        log.info("Login attempt for email domain: {}", emailDomain(r.email()));
        AuthResponse response = service.login(r);
        log.info("Login successful, role={}", response.role());
        return response;
    }

    /** Logs only the domain part (after @) to avoid exposing personal email addresses. */
    private static String emailDomain(String email) {
        if (email == null) return "unknown";
        int at = email.indexOf('@');
        return at >= 0 ? email.substring(at) : "unknown";
    }
}
