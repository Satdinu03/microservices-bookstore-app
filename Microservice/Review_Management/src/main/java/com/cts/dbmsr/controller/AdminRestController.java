package com.cts.dbmsr.controller;

import com.cts.dbmsr.Entity.Review;
import com.cts.dbmsr.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/reviews")
public class AdminRestController {

    @Autowired
    private ReviewService reviewService;

    @GetMapping("/all")
    public List<Review> getAllReviews() {
        return reviewService.getAllReviews();
    }



    @DeleteMapping("/{bookId}/{reviewId}")
    public ResponseEntity<String> deleteReviewByBookIdAndReviewId(@PathVariable Long bookId, @PathVariable Long reviewId) {
        String result = reviewService.deleteReviewByBookIdAndReviewId(bookId, reviewId);
        if (result.equals("Review deleted successfully.")) {
            return ResponseEntity.ok(result);
        } else if (result.equals("Review not found.")) {
            return ResponseEntity.notFound().build();
        } else {
            return ResponseEntity.badRequest().body(result);
        }
    }

//    @GetMapping("/stats")
//    public ResponseEntity<String> getReviewStats(@RequestParam String bookName, @RequestParam String author) {
//        String stats = reviewService.getReviewStats(bookName, author);
//        return ResponseEntity.ok(stats);
//    }
}
