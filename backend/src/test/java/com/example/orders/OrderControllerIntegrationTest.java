package com.example.orders;

import com.example.orders.order.CreateOrderRequest;
import com.example.orders.order.OrderController;
import com.example.orders.order.OrderResponse;
import com.example.orders.order.OrderService;
import com.example.orders.order.OrderStatus;
import com.example.orders.security.CustomUserDetailsService;
import com.example.orders.security.JwtService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.http.MediaType.APPLICATION_JSON;

@WebMvcTest(OrderController.class)
@AutoConfigureMockMvc
class OrderControllerIntegrationTest {
    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper objectMapper;

    @MockBean
    OrderService service;

    @Test
    @WithMockUser(username = "user@example.com", roles = "CUSTOMER")
    void listReturnsStablePagedJsonStructure() throws Exception {
        OrderResponse response = new OrderResponse(
                1L,
                "John",
                "MacBook Air",
                2,
                new BigDecimal("1000.00"),
                new BigDecimal("2000.00"),
                OrderStatus.NEW,
                Instant.parse("2026-08-05T00:00:00Z"),
                Instant.parse("2026-08-05T00:00:00Z"),
                "user@example.com");
        when(service.findAll(any(), any(Pageable.class))).thenReturn(
                new PageImpl<>(List.of(response), PageRequest.of(0, 20), 1));

        mvc.perform(get("/api/orders"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.page.size").value(20))
                .andExpect(jsonPath("$.page.totalElements").isNumber())
                .andExpect(jsonPath("$.page.totalPages").isNumber())
                .andExpect(jsonPath("$.page.number").value(0));

        verify(service).findAll(any(), any(Pageable.class));
    }

    @Test
    @WithMockUser(username = "user@example.com", roles = "CUSTOMER")
    void createReturnsCreatedAndResponseBody() throws Exception {
        CreateOrderRequest request = new CreateOrderRequest("John", "MacBook Air", 2, new BigDecimal("1000.00"));
        OrderResponse response = new OrderResponse(
                10L,
                "John",
                "MacBook Air",
                2,
                new BigDecimal("1000.00"),
                new BigDecimal("2000.00"),
                OrderStatus.NEW,
                Instant.parse("2026-08-05T00:00:00Z"),
                Instant.parse("2026-08-05T00:00:00Z"),
                "user@example.com");
        when(service.create(any(CreateOrderRequest.class), any())).thenReturn(response);

        mvc.perform(post("/api/orders")
                        .with(csrf())
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(10))
                .andExpect(jsonPath("$.status").value("NEW"));

        verify(service).create(any(CreateOrderRequest.class), any());
    }
}
