package com.example.orders.order;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    @EntityGraph(attributePaths = "owner")
    Page<Order> findAllByOrderByCreatedAtDesc(Pageable pageable);

    @EntityGraph(attributePaths = "owner")
    Page<Order> findAllByOwnerEmailIgnoreCaseOrderByCreatedAtDesc(String email, Pageable pageable);

    @Override
    @EntityGraph(attributePaths = "owner")
    Optional<Order> findById(Long id);
}
