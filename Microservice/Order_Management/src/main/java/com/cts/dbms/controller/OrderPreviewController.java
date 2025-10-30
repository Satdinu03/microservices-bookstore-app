package com.cts.dbms.controller;

import com.cts.dbms.dto.OrderPreviewDTO;
import com.cts.dbms.dto.OrderRequestDTO;
import com.cts.dbms.dto.OrderResponseDTO;
import com.cts.dbms.service.OrderPreviewService;
import com.cts.dbms.service.OrderService;

import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/order-preview")
public class OrderPreviewController {

    @Autowired
    private OrderPreviewService orderPreviewService;

    @Autowired
    private OrderService orderService;

    /**
     * Get order preview from cart items
     */
    @GetMapping("/from-cart/{userId}")
    public ResponseEntity<OrderPreviewDTO> getPreviewFromCart(@PathVariable Long userId) {
        OrderPreviewDTO preview = orderPreviewService.buildPreviewFromCart(userId);
        return ResponseEntity.ok(preview);
    }

    /**
     * Get order preview from Buy Now (single book)
     */
    @GetMapping("/buy-now/{userId}/{bookId}")
    public ResponseEntity<OrderPreviewDTO> getPreviewFromBuyNow(@PathVariable Long userId, @PathVariable Long bookId) {
        OrderPreviewDTO preview = orderPreviewService.buildPreviewFromBuyNow(bookId, userId);
        return ResponseEntity.ok(preview);
    }

    /**
     * Place the order using preview dataplaceOrderFromPreview
     */
    @PostMapping("/place")
    @Transactional
    public ResponseEntity<OrderResponseDTO> placeOrder(@Valid @RequestBody OrderPreviewDTO request) {
        OrderResponseDTO response = orderService.placeOrderFromPreview(request);

        if ("CART".equalsIgnoreCase(request.getSource())) {
        	orderPreviewService.clearCartAfterOrder(request.getUserId());
        }

        return ResponseEntity.ok(response);
    }
}