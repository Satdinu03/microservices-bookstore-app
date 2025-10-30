package com.cts.dbms.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
// import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartDTO {

    private Long cartId;

    @NotNull(message = "User ID cannot be null")
    private Long userId;

    @NotNull(message = "Book ID cannot be null")
    private Long bookId;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity;

    // Book details from Book service
    private String bookName;
    private String image;
    private String author;

    @DecimalMin(value = "0.0", inclusive = false, message = "Price must be greater than 0")
    private Double bookPrice;

    // Optional discount (can be null)
    private Double discount;

    // Computed discounted price
    private Double discountedPrice;

    // Computed total price for this cart item
    private Double bookTotalPrice;
}