package com.cts.dbms.dto;

import com.cts.dbms.enums.OrderStatus;
import com.cts.dbms.enums.PaymentMethod;
import lombok.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponseDTO {

    @NotNull(message = "Order ID is required")
    private Long orderId;

    @NotBlank(message = "User ID is required")
    private Long userId;

    @NotNull(message = "Order date is required")
    private LocalDateTime orderDate;

    @NotNull(message = "Order status is required")
    private OrderStatus status;

    @NotEmpty(message = "Order must contain at least one item")
    private List<@Valid OrderItemDetailDTO> items;

    @Valid
    @NotNull(message = "Shipping details are required")
    private ShippingDetailsDTO shippingDetails;

    @DecimalMin(value = "0.0", inclusive = false, message = "Original price must be positive")
    private double originalPrice;

    @DecimalMin(value = "0.0", message = "Shipping fee must be non-negative")
    private double shippingFee;

    @NotNull(message = "Payment method is required")
    private PaymentMethod paymentMethod;
}