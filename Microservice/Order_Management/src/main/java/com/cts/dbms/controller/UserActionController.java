package com.cts.dbms.controller;

/*
import com.cts.dbms.dto.CartDTO;
import com.cts.dbms.dto.WishlistDTO;
import com.cts.dbms.entity.Cart;
import com.cts.dbms.exception.ResourceNotFoundException;
import com.cts.dbms.service.CartService;
import com.cts.dbms.service.WishlistService;

import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/user-action")
public class UserActionController {

    @Autowired
    private CartService cartService;

    @Autowired
    private WishlistService wishlistService;

    // ✅ Move a single book from Wishlist to Cart
    @Transactional
    @PostMapping("/wishlist-to-cart/{userId}/{bookId}")
    public ResponseEntity<?> moveWishlistToCart(@PathVariable Long userId,
                                                @PathVariable Long bookId) {
        if (!wishlistService.isBookInWishlist(userId, bookId.toString())) {
            throw new ResourceNotFoundException("Book not found in wishlist for user " + userId);
        }

        if (cartService.isBookInCart(userId, bookId.toString())) {
            wishlistService.removeBookFromWishlist(userId, bookId.toString());
            return ResponseEntity.ok("Book already in cart. Removed from wishlist.");
        }

        Cart cartItem = cartService.addToCart(userId, bookId.toString(), 1);
        wishlistService.removeBookFromWishlist(userId, bookId.toString());
        CartDTO dto = cartService.convertToCartDTO(cartItem);
        return ResponseEntity.ok(dto);
    }

    // ✅ Move a single book from Cart to Wishlist
    @Transactional
    @PostMapping("/cart-to-wishlist/{userId}/{bookId}")
    public ResponseEntity<?> moveCartToWishlist(@PathVariable Long userId,
                                                @PathVariable Long bookId) {
        if (!cartService.isBookInCart(userId, bookId.toString())) {
            throw new ResourceNotFoundException("Book not found in cart for user " + userId);
        }

        if (wishlistService.isBookInWishlist(userId, bookId.toString())) {
            cartService.removeFromCart(userId, bookId.toString());
            return ResponseEntity.ok("Book already in wishlist. Removed from cart.");
        }

        WishlistDTO dto = wishlistService.addBookToWishlist(userId, bookId.toString());
        cartService.removeFromCart(userId, bookId.toString());
        return ResponseEntity.ok(dto);
    }

    // ✅ Move all books from Wishlist to Cart
    @Transactional
    @PostMapping("/wishlist-to-cart-all/{userId}")
    public ResponseEntity<List<CartDTO>> moveAllWishlistToCart(@PathVariable Long userId) {
        List<WishlistDTO> wishlistItems = wishlistService.getEnrichedWishlist(userId);
        if (wishlistItems.isEmpty()) {
            throw new ResourceNotFoundException("Wishlist is empty for user " + userId);
        }

        List<CartDTO> cartItems = new ArrayList<>();
        for (WishlistDTO item : wishlistItems) {
            String bookId = item.getBookId();
            if (!cartService.isBookInCart(userId, bookId)) {
                Cart cartItem = cartService.addToCart(userId, bookId, 1);
                cartItems.add(cartService.convertToCartDTO(cartItem));
            }
            wishlistService.removeBookFromWishlist(userId, bookId);
        }

        return ResponseEntity.ok(cartItems);
    }
}
*/