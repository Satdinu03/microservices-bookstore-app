package com.cts.dbms.controller;

import com.cts.dbms.dto.WishlistDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;


import com.cts.dbms.entity.Wishlist;
import com.cts.dbms.service.WishlistService;

import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private static final Logger logger = LoggerFactory.getLogger(WishlistController.class);

    @Autowired
    private WishlistService wishlistService;

    
    @GetMapping("/{userId}/books")
    public ResponseEntity<List<WishlistDTO>> getBookDetails(@PathVariable Long userId) {
        logger.info("Fetching book details from wishlist for user {}", userId);
        List<WishlistDTO> wishlistDTOs = wishlistService.getEnrichedWishlist(userId);
        return ResponseEntity.ok(wishlistDTOs);
    }

    @GetMapping("/{userId}/book/{bookId}")
    public ResponseEntity<Boolean> checkWishlistItem(@PathVariable Long userId, @PathVariable String bookId) {
        logger.info("Checking if book {} is in wishlist for user {}", bookId, userId);
        boolean exists = wishlistService.isBookInWishlist(userId, bookId);
        return ResponseEntity.ok(exists);
    }

    @Transactional
    @PostMapping("/{userId}/add/{bookId}")
    public ResponseEntity<WishlistDTO> addBookToWishlist(@PathVariable Long userId, @PathVariable String bookId) {
        logger.info("Request to add book {} to wishlist for user {}", bookId, userId);
        WishlistDTO dto = wishlistService.addBookToWishlist(userId, bookId);
        logger.info("Successfully added book {} to wishlist for user {}", bookId, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    @Transactional
    @DeleteMapping("/{userId}/remove/{bookId}")
    public ResponseEntity<String> removeBookFromWishlist(@PathVariable Long userId, @PathVariable String bookId) {
        logger.info("Request to remove book {} from wishlist for user {}", bookId, userId);
        wishlistService.removeBookFromWishlist(userId, bookId);
        logger.info("Successfully removed book {} from wishlist for user {}", bookId, userId);
        return ResponseEntity.ok("Book removed from wishlist.");
    }

    @Transactional
    @DeleteMapping("/{userId}/clear")
    public ResponseEntity<String> clearWishlist(@PathVariable Long userId) {
        logger.info("Request to clear wishlist for user {}", userId);
        wishlistService.clearWishlist(userId);
        logger.info("Wishlist cleared for user {}", userId);
        return ResponseEntity.ok("Wishlist cleared.");
    }

    @GetMapping("/{userId}/bookIds")
    public ResponseEntity<List<String>> getBookIdsInWishlist(@PathVariable Long userId) {
        logger.info("Fetching book IDs from wishlist for user {}", userId);
        List<String> bookIds = wishlistService.getBookIdsInWishlist(userId);
        return ResponseEntity.ok(bookIds);
    }

    @GetMapping("/{userId}/booksWithDetails")
    public ResponseEntity<List<WishlistDTO>> getWishlistBooksWithDetails(@PathVariable Long userId) {
        logger.info("Fetching wishlist books with full details for user {}", userId);
        List<WishlistDTO> books = wishlistService.getWishlistBooksWithDetails(userId);
        return ResponseEntity.ok(books);
    }

    
}