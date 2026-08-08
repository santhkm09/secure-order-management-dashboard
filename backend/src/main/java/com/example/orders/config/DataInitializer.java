package com.example.orders.config;

import com.example.orders.user.AppUser;
import com.example.orders.user.Role;
import com.example.orders.user.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {
    @Bean
    @ConditionalOnProperty(name = "app.seed-demo-data.enabled", havingValue = "true")
    CommandLineRunner seed(UserRepository users, PasswordEncoder encoder) {
        return args -> {
            if (!users.existsByEmailIgnoreCase("admin@example.com")) {
                users.save(AppUser.builder().name("Admin").email("admin@example.com")
                        .password(encoder.encode("Admin@123")).role(Role.ADMIN).build());
            }
            if (!users.existsByEmailIgnoreCase("user@example.com")) {
                users.save(AppUser.builder().name("Demo User").email("user@example.com")
                        .password(encoder.encode("User@123")).role(Role.CUSTOMER).build());
            }
        };
    }
}
