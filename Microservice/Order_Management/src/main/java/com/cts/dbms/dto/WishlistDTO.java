package com.cts.dbms.dto;



import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;



@Data
@NoArgsConstructor
@AllArgsConstructor
public class WishlistDTO {

    private Long wishlistId; // Usually auto-generated, no need to validate

    @NotNull(message = "User ID is required")
    private Long userId;

    @NotBlank(message = "Book ID is required")
    private String bookId;

    // These fields are usually populated from Book service, so validation is optional
    private String title;
    private String author;
    private String image;

    @DecimalMin(value = "0.0", inclusive = true, message = "Price must be non-negative")
    private Double price;
}