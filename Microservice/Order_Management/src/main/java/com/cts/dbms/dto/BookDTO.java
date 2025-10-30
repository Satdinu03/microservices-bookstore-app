package com.cts.dbms.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookDTO {

    @JsonProperty("id")
    private String bookId;

    @JsonProperty("name")
    private String bookName;
    private String author;
    private String image;
    private String description;

    private double price;     // Price before discount
    private double discount;          // Discount percentage
    private double discountedPrice;   // Final price after discount
}