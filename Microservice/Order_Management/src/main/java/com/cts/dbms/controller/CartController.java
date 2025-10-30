package com.cts.dbms.controller;

import com.cts.dbms.dto.CartDTO;
import com.cts.dbms.dto.OrderSummaryDTO;
import com.cts.dbms.entity.Cart;
import com.cts.dbms.service.CartService;

import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    private CartService cartService;

    // ✅ Get enriched cart items for a user
    @GetMapping("/{userId}")
    public ResponseEntity<List<CartDTO>> getCartItems(@PathVariable Long userId) {
        List<CartDTO> items = cartService.getEnrichedCart(userId);
        return ResponseEntity.ok(items);
    }

    // ✅ Add a book to cart and return enriched DTO
    @Transactional
    @PostMapping("/add/{userId}/{bookId}/{quantity}")
    public ResponseEntity<CartDTO> addToCart(@PathVariable Long userId,
                                             @PathVariable Long bookId,
                                             @PathVariable Integer quantity) {
        Cart cartItem = cartService.addToCart(userId, bookId, quantity);
        CartDTO dto = cartService.convertToCartDTO(cartItem);
        return ResponseEntity.ok(dto);
    }

    // ✅ Update quantity of a cart item
    @Transactional
    @PutMapping("/update")
    public ResponseEntity<String> updateQuantity(@RequestParam Long userId,
                                                 @RequestParam Long bookId,
                                                 @RequestParam Integer quantity) {
        cartService.updateCartItemQuantity(userId, bookId, quantity);
        return ResponseEntity.ok("Quantity updated successfully");
    }

    // ✅ Remove a book from cart
    @Transactional
    @DeleteMapping("/remove")
    public ResponseEntity<String> removeFromCart(@RequestParam Long userId,
                                                 @RequestParam Long bookId) {
        cartService.removeFromCart(userId, bookId);
        return ResponseEntity.ok("Item removed from cart");
    }

    // ✅ Clear entire cart for a user
    @Transactional
    @DeleteMapping("/clear/{userId}")
    public ResponseEntity<String> clearCart(@PathVariable Long userId) {
        cartService.clearCart(userId);
        return ResponseEntity.ok("Cart cleared");
    }

    // ✅ Get total cart value
    @GetMapping("/total/{userId}")
    public ResponseEntity<Double> getCartTotal(@PathVariable Long userId) {
        Double total = cartService.calculateCartTotal(userId);
        return ResponseEntity.ok(total);
    }

   @GetMapping("/summary/{userId}")
    public OrderSummaryDTO getCartSummary(@PathVariable Long userId) {
        return cartService.getCartSummary(userId);
    }


    // ✅ Get a specific cart item with book details
    @GetMapping("/item")
    public ResponseEntity<CartDTO> getCartItem(@RequestParam Long userId,
                                               @RequestParam Long bookId) {
        Cart cart = cartService.getCartItemOrThrow(userId, bookId);
        CartDTO dto = cartService.convertToCartDTO(cart);
        return ResponseEntity.ok(dto);
    }

    // Get book IDs from cart for a user
    @GetMapping("/{userId}/bookIds")
    public ResponseEntity<List<Long>> getBookIdsInCart(@PathVariable Long userId) {
        List<CartDTO> cartItems = cartService.getEnrichedCart(userId);
        List<Long> bookIds = cartItems.stream()
            .map(CartDTO::getBookId)
            .collect(java.util.stream.Collectors.toList());
        return ResponseEntity.ok(bookIds);
    }

    // Get cart books with full details
    @GetMapping("/{userId}/booksWithDetails")
    public ResponseEntity<List<CartDTO>> getCartBooksWithDetails(@PathVariable Long userId) {
        List<CartDTO> books = cartService.getCartBooksWithDetails(userId);
        return ResponseEntity.ok(books);
    }
}