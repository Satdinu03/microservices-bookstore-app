package com.cts.dbms.service;

import com.cts.dbms.dto.OrderPreviewDTO;
import com.cts.dbms.dto.OrderRequestDTO;
import com.cts.dbms.dto.OrderResponseDTO;

import java.util.List;

public interface OrderService {
    
    List<OrderResponseDTO> getAllOrders();
    List<OrderResponseDTO> getOrdersByUser(Long userId);
    OrderResponseDTO getOrderById(Long orderId);
	OrderResponseDTO placeOrderFromPreview(OrderPreviewDTO preview);
}
