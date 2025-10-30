package com.cts.dbms.service;

import com.cts.dbms.dto.*;
import com.cts.dbms.entity.*;
import com.cts.dbms.enums.OrderStatus;
import com.cts.dbms.enums.PaymentMethod;
import com.cts.dbms.repository.*;
import com.cts.dbms.client.BookClient;
import com.cts.dbms.client.InventoryFeignClient;
import com.cts.dbms.exception.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class OrderServiceImpl implements OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private BookClient bookClient;

    @Autowired
    private InventoryFeignClient inventoryFeignClient;

    @Override
    @Transactional
    public OrderResponseDTO placeOrderFromPreview(OrderPreviewDTO preview) {
        if (preview == null || preview.getItems() == null || preview.getItems().isEmpty()) {
            throw new InvalidRequestException("Order preview is invalid or contains no items.");
        }

        if (preview.getShippingDetails() == null) {
            throw new InvalidRequestException("Shipping details are required.");
        }

        Order order = new Order();
        order.setUserId(preview.getUserId());
        order.setOrderDate(LocalDateTime.now());
        order.setStatus(OrderStatus.PLACED);

        // Convert ShippingDetailsDTO to Embedded ShippingDetails
        ShippingDetailsDTO detailsDTO = preview.getShippingDetails();
        ShippingDetails shippingDetails = new ShippingDetails(
            detailsDTO.getFullName(),
            detailsDTO.getPhoneNumber(),
            detailsDTO.getEmail(),
            detailsDTO.getAddress(),
            detailsDTO.getCity(),
            detailsDTO.getState(),
            detailsDTO.getPostalCode(),
            detailsDTO.getCountry()
        );
        order.setShippingDetails(shippingDetails);

        double originalPrice = 0.0;
        double totalBookItemPrice = 0.0;

        for (BookItemDTO itemDTO : preview.getItems()) {
            double itemTotal = itemDTO.getPricePerBook() * itemDTO.getQuantity();

            originalPrice += itemDTO.getPricePerBook() * itemDTO.getQuantity(); // assuming no separate original price
            totalBookItemPrice += itemTotal;

            OrderItem orderItem = new OrderItem();
            orderItem.setBookId(itemDTO.getBookId());
            
            // Use author from payload, fetch book name from service
            String bookAuthor = itemDTO.getAuthor() != null ? itemDTO.getAuthor() : "Unknown Author";
            String bookImage = itemDTO.getImageUrl();
            String bookTitle = "Book ID: " + itemDTO.getBookId(); // Default fallback
            
            // Try to get book name from service
            try {
                BookDTO bookDetails = bookClient.getBookById(itemDTO.getBookId());
                if (bookDetails != null && bookDetails.getBookName() != null) {
                    bookTitle = bookDetails.getBookName();
                }
            } catch (Exception e) {
                log.warn("Could not fetch book name for ID {}, using fallback", itemDTO.getBookId());
            }
            
            orderItem.setBookTitle(bookTitle);
            orderItem.setBookImage(bookImage);
            orderItem.setBookAuthor(bookAuthor);
            orderItem.setOriginalBookPrice(itemDTO.getPricePerBook());
            orderItem.setQuantity(itemDTO.getQuantity());
            orderItem.setTotalBookItemPrice(itemTotal);

            order.addItem(orderItem);
        }


        double shippingFee = preview.getSummary().getShippingFee();

        order.setOriginalPrice(originalPrice);
        order.setShippingFee(shippingFee);
        order.setPaymentMethod(PaymentMethod.valueOf(preview.getPaymentMethod()));

        Order savedOrder = orderRepository.save(order);

        // Reduce inventory stock
        try {
            List<OrderItemDTO> itemsToReduce = preview.getItems().stream()
                .map(item -> new OrderItemDTO(item.getBookId(), item.getQuantity()))
                .collect(Collectors.toList());

            inventoryFeignClient.reduceStockBatch(itemsToReduce);
        } catch (Exception e) {
            throw new InventoryUpdateException("Inventory update failed: " + e.getMessage());
        }

        return mapToResponseDTO(savedOrder);
    }


    @Override
    public List<OrderResponseDTO> getAllOrders() {
        List<Order> orders = orderRepository.findAll();
        return orders.stream().map(this::mapToResponseDTO).collect(Collectors.toList());
    }

    @Override
    public List<OrderResponseDTO> getOrdersByUser(Long userId) {
        List<Order> orders = orderRepository.findByUserId(userId);
        return orders.stream().map(this::mapToResponseDTO).collect(Collectors.toList());
    }

    @Override
    public OrderResponseDTO getOrderById(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + orderId));
        return mapToResponseDTO(order);
    }

    private OrderResponseDTO mapToResponseDTO(Order order) {
        List<OrderItemDetailDTO> itemDetails = order.getItems().stream().map(item -> {
            return new OrderItemDetailDTO(
                item.getBookId(),
                item.getBookTitle(),
                item.getBookAuthor(),
                item.getBookImage(),
                item.getOriginalBookPrice(),
                item.getQuantity(),
                item.getTotalBookItemPrice()
            );
        }).collect(Collectors.toList());

        ShippingDetails details = order.getShippingDetails();
        ShippingDetailsDTO detailsDTO = new ShippingDetailsDTO(
            details.getFullName(),
            details.getPhoneNumber(),
            details.getEmail(),
            details.getAddress(),
            details.getCity(),
            details.getState(),
            details.getPostalCode(),
            details.getCountry()
        );

        return new OrderResponseDTO(
            order.getId(),
            order.getUserId(),
            order.getOrderDate(),
            order.getStatus(),
            itemDetails,
            detailsDTO,
            order.getOriginalPrice(),
            order.getShippingFee(),
            order.getPaymentMethod()
        );
    }





	
}