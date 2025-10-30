package com.cts.dbms.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "wishlist") // Explicit table name
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Wishlist {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id") // Primary key column
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "book_id", nullable = false)
    private String bookId;
}
