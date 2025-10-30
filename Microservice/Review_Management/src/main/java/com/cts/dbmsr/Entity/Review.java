package com.cts.dbmsr.Entity;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "Review_Management")
public class Review {

    @Id
     @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long userId;
    private Long bookId;
    private String title;
    private String text;
    private int rating;

    @ElementCollection
    @CollectionTable(
        name = "review_tags",
        joinColumns = @JoinColumn(name = "review_id")
    )
    @Column(name = "tag")
    private List<String> tags;

    private Boolean recommend;
   
}
