package com.cts.dbms.repository;

import com.cts.dbms.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    // You can add custom queries if needed later
}
