package com.example.orders.security;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private static final Logger log = LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private final JwtService jwtService;
    private final CustomUserDetailsService users;

    public JwtAuthenticationFilter(JwtService jwtService, CustomUserDetailsService users) {
        this.jwtService = jwtService;
        this.users = users;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest req) {
        String path = req.getServletPath();
        return "OPTIONS".equalsIgnoreCase(req.getMethod())
                || path.startsWith("/api/auth/")
                || path.equals("/actuator/health")
                || path.startsWith("/h2-console");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {

        String header = req.getHeader("Authorization");

        if (header == null || !header.startsWith("Bearer ")) {
            log.debug("No Bearer token on {} {}", req.getMethod(), req.getServletPath());
            chain.doFilter(req, res);
            return;
        }

        if (SecurityContextHolder.getContext().getAuthentication() != null) {
            log.debug("Security context already populated, skipping JWT filter");
            chain.doFilter(req, res);
            return;
        }

        String token = header.substring(7);
        try {
            String email = jwtService.extractUsername(token);
            log.debug("JWT extracted for email domain: {}", emailDomain(email));

            UserDetails user = users.loadUserByUsername(email);

            if (jwtService.isValid(token, user)) {
                var auth = new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
                auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(req));
                SecurityContextHolder.getContext().setAuthentication(auth);
                log.debug("JWT authenticated: username={}, roles={}", user.getUsername(), user.getAuthorities());
            } else {
                log.warn("JWT validation failed for {} {}", req.getMethod(), req.getServletPath());
            }
        } catch (RuntimeException ex) {
            log.warn("JWT processing error on {} {}: {}", req.getMethod(), req.getServletPath(), ex.getMessage());
        }

        chain.doFilter(req, res);
    }

    private static String emailDomain(String email) {
        if (email == null) return "unknown";
        int at = email.indexOf('@');
        return at >= 0 ? email.substring(at) : "unknown";
    }
}
