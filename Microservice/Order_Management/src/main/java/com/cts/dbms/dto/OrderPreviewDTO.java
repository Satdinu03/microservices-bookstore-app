package com.cts.dbms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderPreviewDTO {
    private Long userId;
    private List<BookItemDTO> items;
    private OrderSummaryDTO summary;
    private ShippingDetailsDTO shippingDetails;
    private String paymentMethod; // e.g., "UPI", "Card", "COD"
    private String source; // "CART" or "BUY_NOW"
}