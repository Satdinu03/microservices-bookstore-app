package com.cts.dbms.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "order_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @Column(nullable = false)
    private String bookId;

    private String bookTitle;
    private String bookAuthor;
    private String bookImage;

    @Column(nullable = false)
    private Double originalBookPrice;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false)
    private Double totalBookItemPrice;

    public Double getSubtotal() {
        return (originalBookPrice != null && quantity != null) ? originalBookPrice * quantity : 0.0;
    }
}