package com.cts.dbmsr.service;

import com.cts.dbmsr.Entity.Review;
import com.cts.dbmsr.repository.ReviewRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;


import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReviewServiceTest {

    @Mock
    private ReviewRepository reviewRepo;

    @InjectMocks
    private ReviewService reviewService;

    private Review testReview;

    @BeforeEach
    void setUp() {
        testReview = new Review();
        testReview.setId(1L);
        testReview.setUserId(1L);
        testReview.setBookId(1L);
        testReview.setRating(5);
        testReview.setText("Great book!");
        testReview.setTitle("Great Review");
        testReview.setRecommend(true);
    }

    @Test
    void addReview_NewReview_ShouldAddSuccessfully() {
        when(reviewRepo.findByUserIdAndBookId(1L, 1L)).thenReturn(Optional.empty());
        when(reviewRepo.save(any(Review.class))).thenReturn(testReview);

        Review result = reviewService.addReview(testReview);

        assertNotNull(result);
        assertEquals("Great book!", result.getText());
        verify(reviewRepo).save(testReview);
    }

    @Test
    void addReview_DuplicateReview_ShouldThrowException() {
        when(reviewRepo.findByUserIdAndBookId(1L, 1L)).thenReturn(Optional.of(testReview));

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> reviewService.addReview(testReview));
        assertEquals("User has already reviewed this book. Only one review per user per book is allowed.", 
                exception.getMessage());
    }

    @Test
    void getReviewsByBookId_ShouldReturnReviews() {
        List<Review> reviews = Arrays.asList(testReview);
        when(reviewRepo.findByBookId(1L)).thenReturn(reviews);

        List<Review> result = reviewService.getReviewsByBookId(1L);

        assertEquals(1, result.size());
        assertEquals(testReview, result.get(0));
    }

    @Test
    void getAllReviews_ShouldReturnAllReviews() {
        List<Review> reviews = Arrays.asList(testReview);
        when(reviewRepo.findAll()).thenReturn(reviews);

        List<Review> result = reviewService.getAllReviews();

        assertEquals(1, result.size());
        assertEquals(testReview, result.get(0));
    }

    @Test
    void canUserReviewBook_NoExistingReview_ShouldReturnTrue() {
        when(reviewRepo.findByUserIdAndBookId(1L, 1L)).thenReturn(Optional.empty());

        boolean result = reviewService.canUserReviewBook(1L, 1L);

        assertTrue(result);
    }

    @Test
    void canUserReviewBook_ExistingReview_ShouldReturnFalse() {
        when(reviewRepo.findByUserIdAndBookId(1L, 1L)).thenReturn(Optional.of(testReview));

        boolean result = reviewService.canUserReviewBook(1L, 1L);

        assertFalse(result);
    }

    @Test
    void deleteReviewByBookIdAndReviewId_ValidReview_ShouldDeleteSuccessfully() {
        when(reviewRepo.findById(1L)).thenReturn(Optional.of(testReview));

        String result = reviewService.deleteReviewByBookIdAndReviewId(1L, 1L);

        assertEquals("Review deleted successfully.", result);
        verify(reviewRepo).deleteById(1L);
    }

    @Test
    void deleteReviewByBookIdAndReviewId_ReviewNotFound_ShouldReturnNotFoundMessage() {
        when(reviewRepo.findById(1L)).thenReturn(Optional.empty());

        String result = reviewService.deleteReviewByBookIdAndReviewId(1L, 1L);

        assertEquals("Review not found.", result);
        verify(reviewRepo, never()).deleteById(anyLong());
    }

    @Test
    void deleteReviewByBookIdAndReviewId_WrongBookId_ShouldReturnMismatchMessage() {
        testReview.setBookId(2L); // Different book ID
        when(reviewRepo.findById(1L)).thenReturn(Optional.of(testReview));

        String result = reviewService.deleteReviewByBookIdAndReviewId(1L, 1L);

        assertEquals("Review does not belong to the specified book.", result);
        verify(reviewRepo, never()).deleteById(anyLong());
    }

    @Test
    void addReview_NullReview_ShouldHandleGracefully() {
        when(reviewRepo.findByUserIdAndBookId(any(), any())).thenReturn(Optional.empty());
        when(reviewRepo.save(any())).thenReturn(null);

        Review result = reviewService.addReview(new Review());

        assertNull(result);
    }

    @Test
    void getReviewsByBookId_EmptyResult_ShouldReturnEmptyList() {
        when(reviewRepo.findByBookId(1L)).thenReturn(Arrays.asList());

        List<Review> result = reviewService.getReviewsByBookId(1L);

        assertTrue(result.isEmpty());
    }
}