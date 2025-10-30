package com.cts.dbmsr.service;

import com.cts.dbmsr.Entity.Review;
import com.cts.dbmsr.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.OptionalDouble;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepo;

    // Add a new review with duplicate check
    public Review addReview(Review review) {
        // Check if user already has a review for this book
        Optional<Review> existingReview = reviewRepo.findByUserIdAndBookId(review.getUserId(), review.getBookId());
        if (existingReview.isPresent()) {
            throw new RuntimeException("User has already reviewed this book. Only one review per user per book is allowed.");
        }
        return reviewRepo.save(review);
    }

    // Get reviews by book ID
    public List<Review> getReviewsByBookId(Long bookId) {
        return reviewRepo.findByBookId(bookId);
    }



    // Get all reviews
    public List<Review> getAllReviews() {
        return reviewRepo.findAll();
    }

    // Check if user can review a book (hasn't reviewed it already)
    public boolean canUserReviewBook(Long userId, Long bookId) {
        return !reviewRepo.findByUserIdAndBookId(userId, bookId).isPresent();
    }

    // Delete review by book ID and review ID
    public String deleteReviewByBookIdAndReviewId(Long bookId, Long reviewId) {
        Optional<Review> reviewOpt = reviewRepo.findById(reviewId);
        if (reviewOpt.isPresent()) {
            Review review = reviewOpt.get();
            if (review.getBookId().equals(bookId)) {
                reviewRepo.deleteById(reviewId);
                return "Review deleted successfully.";
            } else {
                return "Review does not belong to the specified book.";
            }
        } else {
            return "Review not found.";
        }
    }
}