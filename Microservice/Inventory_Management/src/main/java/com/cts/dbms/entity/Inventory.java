package com.cts.dbms.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "inventory_tbl")
@Data
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Inventory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;    
    
    @Column(name = "book_id")
    private Long bookId;
    
    @Column(name = "quantity")
    private int quantity;
}
