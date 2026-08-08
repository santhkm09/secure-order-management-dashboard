package com.example.orders.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Collections;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtService {
    private static final int MIN_SECRET_LENGTH = 32;
    private final SecretKey key;
    private final long expirationMs;
    private final String issuer;
    private final String audience;

    public JwtService(@Value("${app.jwt.secret}") String secret,
                      @Value("${app.jwt.expiration-ms:3600000}") long expirationMs,
                      @Value("${app.jwt.issuer:secure-order-management}") String issuer,
                      @Value("${app.jwt.audience:secure-order-management-api}") String audience){
        if (secret == null || secret.length() < MIN_SECRET_LENGTH) {
            throw new IllegalStateException("JWT secret must be at least 32 characters");
        }
        if (expirationMs <= 0) {
            throw new IllegalStateException("JWT expiration must be greater than 0");
        }
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
        this.issuer = issuer;
        this.audience = audience;
    }

    public String generateToken(UserDetails user){
        Instant now = Instant.now();
        return Jwts.builder()
                .id(UUID.randomUUID().toString())
                .issuer(issuer)
                .audience().add(audience).and()
                .subject(user.getUsername())
                .issuedAt(Date.from(now))
                .notBefore(Date.from(now))
                .expiration(Date.from(now.plusMillis(expirationMs)))
                .signWith(key)
                .compact();
    }

    public String extractUsername(String token){
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload().getSubject(); }

    public boolean isValid(String token, UserDetails user){
        try {
            var claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
            boolean subjectMatches = claims.getSubject() != null && claims.getSubject().equalsIgnoreCase(user.getUsername());
            boolean notExpired = claims.getExpiration() != null && claims.getExpiration().after(new Date());
            boolean issuerMatches = issuer.equals(claims.getIssuer());
            boolean audienceMatches = claims.getAudience() != null
                    && !Collections.disjoint(claims.getAudience(), Collections.singleton(audience));
            return subjectMatches && notExpired && issuerMatches && audienceMatches;
        }
        catch (JwtException | IllegalArgumentException ex){
            return false;
        }
    }
}
