package com.example.orders.order;

import com.example.orders.exception.BadRequestException;
import com.example.orders.exception.ConflictException;
import com.example.orders.exception.ForbiddenOperationException;
import com.example.orders.exception.ResourceNotFoundException;
import com.example.orders.user.AppUser;
import com.example.orders.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class OrderService {
    private static final Logger log = LoggerFactory.getLogger(OrderService.class);
    private final OrderRepository orders;
    private final UserRepository users;

    public OrderService(OrderRepository orders, UserRepository users){ this.orders = orders; this.users = users; }

    @Transactional(readOnly = true)
    public Page<OrderResponse> findAll(Authentication auth, Pageable pageable){
        if (isAdmin(auth)) return orders.findAllByOrderByCreatedAtDesc(pageable).map(this::map);
        return orders.findAllByOwnerEmailIgnoreCaseOrderByCreatedAtDesc(currentUserEmail(auth), pageable).map(this::map);
    }

    @Transactional(readOnly = true)
    public OrderResponse findById(Long id, Authentication auth){ return map(authorize(id, auth)); }

    @Transactional
    public OrderResponse create(CreateOrderRequest r, Authentication auth){
        AppUser owner = users.findByEmailIgnoreCase(currentUserEmail(auth)).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Order saved = orders.save(Order.builder()
                .customerName(r.customerName().trim())
                .productName(r.productName().trim())
                .quantity(r.quantity())
                .unitPrice(r.unitPrice())
                .status(OrderStatus.NEW)
                .owner(owner)
                .build());
        log.info("Order {} created by userId={}", saved.getId(), owner.getId());
        return map(saved);
    }

    @Transactional
    public OrderResponse updateDetails(Long id, UpdateOrderRequest r, Authentication auth){
        Order o = authorize(id, auth);
        if (o.getStatus() == OrderStatus.SHIPPED || o.getStatus() == OrderStatus.CANCELLED) {
            throw new ConflictException("Cannot edit order in " + o.getStatus() + " status");
        }
        o.setCustomerName(r.customerName().trim());
        o.setProductName(r.productName().trim());
        o.setQuantity(r.quantity());
        o.setUnitPrice(r.unitPrice());
        log.info("Order {} details updated by userId={}", id, actorId(auth));
        return map(o);
    }

    @Transactional
    public OrderResponse changeStatus(Long id, OrderStatus target, Authentication auth){
        if (!isAdmin(auth)) {
            throw new ForbiddenOperationException("Only admins can change order status");
        }
        if (target == null) throw new BadRequestException("Status is required");
        Order o = authorize(id, auth);
        OrderStatus current = o.getStatus();
        if (current == target) return map(o);
        if (!current.canTransitionTo(target)) {
            throw new ConflictException("Invalid status transition from " + current + " to " + target);
        }
        o.setStatus(target);
        log.info("Order {} status changed {} -> {} by userId={}", id, current, target, actorId(auth));
        return map(o);
    }

    @Transactional
    public OrderResponse cancel(Long id, Authentication auth) {
        Order o = authorize(id, auth);
        OrderStatus current = o.getStatus();
        if (current == OrderStatus.CANCELLED) {
            return map(o);
        }
        if (!current.canTransitionTo(OrderStatus.CANCELLED)) {
            throw new ConflictException("Cannot cancel order in " + current + " status");
        }
        o.setStatus(OrderStatus.CANCELLED);
        log.info("Order {} cancelled from {} by userId={}", id, current, actorId(auth));
        return map(o);
    }

    @Transactional
    public void delete(Long id, Authentication auth){
        Order o = authorize(id, auth);
        orders.delete(o);
        log.info("Order {} deleted by userId={}", id, actorId(auth));
    }

    private Order authorize(Long id, Authentication auth){
        Order o = orders.findById(id).orElseThrow(() -> new ResourceNotFoundException("Order not found: " + id));
        if (isAdmin(auth)) return o;
        String email = currentUserEmail(auth);
        if (o.getOwner().getEmail().equalsIgnoreCase(email)) return o;
        // Return 404 for non-admin unauthorized access to avoid existence leakage.
        throw new ResourceNotFoundException("Order not found: " + id);
    }

    private String currentUserEmail(Authentication auth) {
        if (auth == null || auth.getName() == null || auth.getName().isBlank()) {
            throw new ForbiddenOperationException("Authentication required");
        }
        return auth.getName();
    }

    private String actorId(Authentication auth) {
        return users.findByEmailIgnoreCase(currentUserEmail(auth))
                .map(u -> String.valueOf(u.getId()))
                .orElse("unknown");
    }

    private boolean isAdmin(Authentication auth){
        return auth != null && auth.getAuthorities() != null
                && auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private OrderResponse map(Order o){
        BigDecimal total = o.getUnitPrice().multiply(BigDecimal.valueOf(o.getQuantity())).setScale(2, RoundingMode.HALF_UP);
        return new OrderResponse(o.getId(), o.getCustomerName(), o.getProductName(), o.getQuantity(), o.getUnitPrice(),
                total, o.getStatus(), o.getCreatedAt(), o.getUpdatedAt(), o.getOwner().getEmail());
    }
}
