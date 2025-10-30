package com.cts.dbms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookItemDTO {
    private String bookId;
    private String name;
    private String imageUrl;
    private String author;
    private int quantity;
    private double pricePerBook;
    private double totalPrice; // pricePerBook * quantity
}
