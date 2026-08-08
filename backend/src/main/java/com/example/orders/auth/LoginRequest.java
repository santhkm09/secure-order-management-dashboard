package com.example.orders.auth;
import jakarta.validation.constraints.*;

public record LoginRequest(
		@Email @NotBlank @Size(max = 150) String email,
		@NotBlank @Size(min = 8, max = 72) String password) {
}
