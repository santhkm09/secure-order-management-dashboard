package com.example.orders.order;
import java.math.BigDecimal;
import java.time.Instant;
public record OrderResponse(
        Long id,
        String customerName,
        String productName,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal totalPrice,
        OrderStatus status,
        Instant createdAt,
        Instant updatedAt,
        String ownerEmail) {}
