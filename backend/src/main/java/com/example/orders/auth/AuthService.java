package com.example.orders.auth;

import com.example.orders.exception.ConflictException;
import com.example.orders.security.*;
import com.example.orders.user.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final AuthenticationManager authManager;
    private final JwtService jwt;
    private final CustomUserDetailsService details;

    public AuthService(UserRepository users,
                       PasswordEncoder encoder,
                       AuthenticationManager authManager,
                       JwtService jwt,
                       CustomUserDetailsService details) {
        this.users = users;
        this.encoder = encoder;
        this.authManager = authManager;
        this.jwt = jwt;
        this.details = details;
    }

    @Transactional
    public AuthResponse register(RegisterRequest r) {
        log.debug("Checking for existing account with email domain: {}", emailDomain(r.email()));

        if (users.existsByEmailIgnoreCase(r.email())) {
            log.warn("Registration rejected — email already registered (domain: {})", emailDomain(r.email()));
            throw new ConflictException("Email is already registered");
        }

        AppUser user = users.save(AppUser.builder()
                .name(r.name().trim())
                .email(r.email().trim().toLowerCase())
                .password(encoder.encode(r.password()))
                .role(Role.CUSTOMER)
                .build());

        log.info("New user registered: userId={}, role={}", user.getId(), user.getRole());
        return buildAuthResponse(user);
    }

    public AuthResponse login(LoginRequest r) {
        String email = r.email().trim().toLowerCase();
        log.debug("Authenticating user with email domain: {}", emailDomain(email));

        try {
            Authentication authentication = authManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, r.password()));
            Object principal = authentication.getPrincipal();
            if (!(principal instanceof UserDetails userDetails)) {
                throw new AuthenticationServiceException("Unsupported authenticated principal type");
            }

            String role = extractRole(userDetails);
            String token = jwt.generateToken(userDetails);
            log.info("User logged in with role={}", role);
            return new AuthResponse(token, userDetails.getUsername(), role);
        } catch (BadCredentialsException ex) {
            log.warn("Failed login attempt for email domain: {}", emailDomain(email));
            throw ex;
        }
    }

    private AuthResponse buildAuthResponse(AppUser user) {
        log.debug("Building auth response for userId={}", user.getId());
        UserDetails userDetails = details.loadUserByUsername(user.getEmail());
        String token = jwt.generateToken(userDetails);
        String email = user.getEmail();
        String role = user.getRole().name();

        return new AuthResponse(token, email, role);
    }

    private static String emailDomain(String email) {
        if (email == null) return "unknown";
        int at = email.indexOf('@');
        return at >= 0 ? email.substring(at) : "unknown";
    }

    private static String extractRole(UserDetails userDetails) {
        return userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(a -> a.startsWith("ROLE_"))
                .map(a -> a.substring("ROLE_".length()))
                .findFirst()
                .orElseThrow(() -> new AuthenticationServiceException("Authenticated principal has no role authority"));
    }
}
