package com.example.orders;

import com.example.orders.auth.AuthService;
import com.example.orders.auth.LoginRequest;
import com.example.orders.security.CustomUserDetailsService;
import com.example.orders.security.JwtService;
import com.example.orders.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock
    UserRepository users;

    @Mock
    PasswordEncoder encoder;

    @Mock
    AuthenticationManager authManager;

    @Mock
    JwtService jwt;

    @Mock
    CustomUserDetailsService details;

    private AuthService service;

    @BeforeEach
    void init() {
        service = new AuthService(users, encoder, authManager, jwt, details);
    }

    @Test
    void loginUsesAuthenticatedPrincipalForJwtResponse() {
        UserDetails principal = new User(
                "user@example.com",
                "ignored",
                List.of(new SimpleGrantedAuthority("ROLE_CUSTOMER")));
        var authentication = new UsernamePasswordAuthenticationToken(
                principal,
                null,
                principal.getAuthorities());

        when(authManager.authenticate(any())).thenReturn(authentication);
        when(jwt.generateToken(principal)).thenReturn("jwt-token");

        var response = service.login(new LoginRequest("USER@EXAMPLE.COM", "User@1234!"));

        assertEquals("jwt-token", response.token());
        assertEquals("user@example.com", response.email());
        assertEquals("CUSTOMER", response.role());
        verify(users, never()).findByEmailIgnoreCase(any());
    }

    @Test
    void loginThrowsOnInvalidCredentials() {
        when(authManager.authenticate(any())).thenThrow(new BadCredentialsException("Bad credentials"));

        assertThrows(BadCredentialsException.class,
                () -> service.login(new LoginRequest("user@example.com", "wrong-password")));

        verify(jwt, never()).generateToken(any());
        verify(users, never()).findByEmailIgnoreCase(any());
    }
}

