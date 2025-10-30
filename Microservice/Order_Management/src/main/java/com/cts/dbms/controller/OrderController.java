package com.cts.dbms.controller;

import com.cts.dbms.dto.OrderItemDTO;
import com.cts.dbms.dto.OrderRequestDTO;
import com.cts.dbms.dto.OrderResponseDTO;
import com.cts.dbms.service.OrderService;

import jakarta.transaction.Transactional;
import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    // Place a new order
   

    // Get all orders (for admin)
    @GetMapping("/all")
    public ResponseEntity<List<OrderResponseDTO>> getAllOrders() {
        List<OrderResponseDTO> orders = orderService.getAllOrders();
        return ResponseEntity.ok(orders);
    }

    // Get all orders for a user
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<OrderResponseDTO>> getOrdersByUser(@PathVariable Long userId) {
        List<OrderResponseDTO> orders = orderService.getOrdersByUser(userId);
        return ResponseEntity.ok(orders);
    }

    // Get order by ID
    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponseDTO> getOrderById(@PathVariable Long orderId) {
        OrderResponseDTO order = orderService.getOrderById(orderId);
        return ResponseEntity.ok(order);
    }

    // Get order items by order ID
    @GetMapping("/items/{orderId}")
    public ResponseEntity<List<OrderItemDTO>> getOrderItems(@PathVariable Long orderId) {
        OrderResponseDTO order = orderService.getOrderById(orderId);

        List<OrderItemDTO> items = order.getItems().stream()
            .map(item -> new OrderItemDTO(item.getBookId(), item.getQuantity()))
            .collect(Collectors.toList());

        return ResponseEntity.ok(items);
    }

    // Get book IDs from all orders for a user
    @GetMapping("/user/{userId}/bookIds")
    public ResponseEntity<List<String>> getBookIdsFromOrders(@PathVariable Long userId) {
        List<OrderResponseDTO> orders = orderService.getOrdersByUser(userId);
        List<String> bookIds = orders.stream()
            .flatMap(order -> order.getItems().stream())
            .map(item -> item.getBookId())
            .distinct()
            .collect(Collectors.toList());
        return ResponseEntity.ok(bookIds);
    }

    // Get order books with full details
    @GetMapping("/user/{userId}/booksWithDetails")
    public ResponseEntity<List<OrderResponseDTO>> getOrderBooksWithDetails(@PathVariable Long userId) {
        List<OrderResponseDTO> orders = orderService.getOrdersByUser(userId);
        return ResponseEntity.ok(orders);
    }
}