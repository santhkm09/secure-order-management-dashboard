package com.example.orders.order;

import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService service;

    public OrderController(OrderService service){ this.service = service; }

    @GetMapping
    Page<OrderResponse> all(Authentication a,
                            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable){
        return service.findAll(a, pageable);
    }

    @GetMapping("/{id}")
    OrderResponse one(@PathVariable Long id, Authentication a){ return service.findById(id, a); }

    @PostMapping
    ResponseEntity<OrderResponse> create(@Valid @RequestBody CreateOrderRequest r, Authentication a){
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(r, a));
    }

    @PutMapping("/{id}")
    OrderResponse update(@PathVariable Long id, @Valid @RequestBody UpdateOrderRequest r, Authentication a){
        return service.updateDetails(id, r, a);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    OrderResponse changeStatus(@PathVariable Long id, @Valid @RequestBody OrderStatusUpdateRequest r, Authentication a){
        return service.changeStatus(id, r.status(), a);
    }

    @PostMapping("/{id}/cancel")
    OrderResponse cancel(@PathVariable Long id, Authentication a) {
        return service.cancel(id, a);
    }

    @DeleteMapping("/{id}")
    ResponseEntity<Void> delete(@PathVariable Long id, Authentication a){
        service.delete(id, a);
        return ResponseEntity.noContent().build();
    }
}
