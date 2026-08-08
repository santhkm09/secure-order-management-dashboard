package com.example.orders;

import com.example.orders.exception.ConflictException;
import com.example.orders.exception.ForbiddenOperationException;
import com.example.orders.order.CreateOrderRequest;
import com.example.orders.order.Order;
import com.example.orders.order.OrderRepository;
import com.example.orders.order.OrderService;
import com.example.orders.order.OrderStatus;
import com.example.orders.user.AppUser;
import com.example.orders.user.Role;
import com.example.orders.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class OrderServiceTest {
    @Mock
    OrderRepository orders;

    @Mock
    UserRepository users;

    @InjectMocks
    OrderService service;

    @BeforeEach
    void init() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void createsOrderForAuthenticatedUser() {
        AppUser user = AppUser.builder().id(1L).email("user@example.com").role(Role.CUSTOMER).build();
        when(users.findByEmailIgnoreCase("user@example.com")).thenReturn(Optional.of(user));
        when(orders.save(any())).thenAnswer(i -> {
            Order o = i.getArgument(0);
            o.setId(10L);
            return o;
        });

        var auth = new UsernamePasswordAuthenticationToken("user@example.com", "x");
        var result = service.create(new CreateOrderRequest("John", "Laptop", 2, new BigDecimal("100.00")), auth);

        assertEquals(new BigDecimal("200.00"), result.totalPrice());
        verify(orders).save(any(Order.class));
    }

    @Test
    void customerCannotChangeStatusDirectly() {
        AppUser owner = AppUser.builder().id(1L).email("user@example.com").role(Role.CUSTOMER).build();
        Order order = Order.builder().id(10L).status(OrderStatus.NEW).owner(owner).build();
        when(orders.findById(10L)).thenReturn(Optional.of(order));

        var auth = new UsernamePasswordAuthenticationToken(
                "user@example.com",
                "x",
                List.of(new SimpleGrantedAuthority("ROLE_CUSTOMER")));

        assertThrows(ForbiddenOperationException.class, () -> service.changeStatus(10L, OrderStatus.SHIPPED, auth));
    }

    @Test
    void customerCanCancelOwnNewOrder() {
        AppUser owner = AppUser.builder().id(1L).email("user@example.com").role(Role.CUSTOMER).build();
        Order order = Order.builder()
                .id(10L)
                .customerName("John")
                .productName("MacBook Air")
                .quantity(2)
                .unitPrice(new BigDecimal("100.00"))
                .status(OrderStatus.NEW)
                .owner(owner)
                .build();
        when(orders.findById(10L)).thenReturn(Optional.of(order));
        when(users.findByEmailIgnoreCase("user@example.com")).thenReturn(Optional.of(owner));

        var auth = new UsernamePasswordAuthenticationToken(
                "user@example.com",
                "x",
                List.of(new SimpleGrantedAuthority("ROLE_CUSTOMER")));

        var result = service.cancel(10L, auth);
        assertEquals(OrderStatus.CANCELLED, result.status());
    }

    @Test
    void customerCannotCancelShippedOrder() {
        AppUser owner = AppUser.builder().id(1L).email("user@example.com").role(Role.CUSTOMER).build();
        Order order = Order.builder().id(10L).status(OrderStatus.SHIPPED).owner(owner).build();
        when(orders.findById(10L)).thenReturn(Optional.of(order));

        var auth = new UsernamePasswordAuthenticationToken(
                "user@example.com",
                "x",
                List.of(new SimpleGrantedAuthority("ROLE_CUSTOMER")));

        assertThrows(ConflictException.class, () -> service.cancel(10L, auth));
    }
}
