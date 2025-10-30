package com.cts.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "books")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Book {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String author;
    private Double price;
    private String genre;

    @Column(length = 1000)
    private String description;
    
    @Column(columnDefinition = "LONGTEXT")
    private String image;
    private Long stock_id;
}
