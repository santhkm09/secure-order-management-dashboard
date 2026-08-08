package com.example.orders.security;

import com.example.orders.user.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {
    private static final Logger log = LoggerFactory.getLogger(CustomUserDetailsService.class);

    private final UserRepository repository;

    public CustomUserDetailsService(UserRepository repository) {
        this.repository = repository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) {
        log.debug("Loading user by email domain: {}", emailDomain(email));

        AppUser user = repository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> {
                    log.warn("User not found for email domain: {}", emailDomain(email));
                    return new UsernameNotFoundException("User not found");
                });

        log.debug("User loaded: userId={}, role={}", user.getId(), user.getRole());
        return User.withUsername(user.getEmail())
                .password(user.getPassword())
                .roles(user.getRole().name())
                .build();
    }

    private static String emailDomain(String email) {
        if (email == null) return "unknown";
        int at = email.indexOf('@');
        return at >= 0 ? email.substring(at) : "unknown";
    }
}
