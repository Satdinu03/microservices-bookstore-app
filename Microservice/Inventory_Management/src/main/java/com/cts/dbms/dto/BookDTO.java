package com.cts.dbms.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookDTO {
    private Long id;
    private String name;
    private String author;
    private Double price;
    private String genre;
    private String description;
    private String image;
    private Long stock_id;
}
