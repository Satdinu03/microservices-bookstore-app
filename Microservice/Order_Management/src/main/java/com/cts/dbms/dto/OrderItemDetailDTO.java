package com.cts.dbms.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderItemDetailDTO {

    @NotBlank(message = "Book ID is required")
    private String bookId;

    @NotBlank(message = "Book title is required")
    private String bookTitle;

    @NotBlank(message = "Book author is required")
    private String bookAuthor;

    private String bookimage;

    @DecimalMin(value = "0.0", inclusive = false, message = "Original price must be positive")
    private double originalBookPrice;

    @Min(value = 1, message = "Quantity must be at least 1")
    private int quantity;

    @DecimalMin(value = "0.0", message = "Total item price must be non-negative")
    private double totalBookItemPrice;
}