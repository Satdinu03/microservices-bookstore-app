package com.cts.dbmsr.controller;

import com.cts.dbmsr.Entity.Review;
import com.cts.dbmsr.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @PostMapping
    public ResponseEntity<?> addReview(@RequestBody Review review) {
        try {
            Review savedReview = reviewService.addReview(review);
            return ResponseEntity.ok(savedReview);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/book/{bookId}")
    public List<Review> getReviewsByBookId(@PathVariable Long bookId) {
        return reviewService.getReviewsByBookId(bookId);
    }

    @GetMapping("/can-review/{userId}/{bookId}")
    public ResponseEntity<Boolean> canUserReviewBook(@PathVariable Long userId, @PathVariable Long bookId) {
        boolean canReview = reviewService.canUserReviewBook(userId, bookId);
        return ResponseEntity.ok(canReview);
    }
}
