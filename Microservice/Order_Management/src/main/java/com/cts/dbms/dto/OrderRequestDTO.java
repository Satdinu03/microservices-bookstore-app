package com.cts.dbms.dto;

import com.cts.dbms.enums.PaymentMethod;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderRequestDTO {

    @NotBlank(message = "User ID is required")
    private String userId;

    @NotEmpty(message = "Order must contain at least one item")
    private List<@Valid OrderItemDTO> items;

    @Valid
    @NotNull(message = "Shipping details are required")
    private ShippingDetailsDTO shippingDetails;

    @NotNull(message = "Payment method is required")
    private PaymentMethod paymentMethod;
    
    @NotBlank(message = "Source is required")
    private String source; // "CART" or "BUY_NOW"
    
    
}