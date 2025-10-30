package com.cts.dbms.service;

import com.cts.dbms.client.BookClient;
import com.cts.dbms.client.AdminServiceClient;
import com.cts.dbms.dto.BookDTO;
import com.cts.dbms.dto.CartDTO;
import com.cts.dbms.dto.OrderSummaryDTO;
import com.cts.dbms.entity.Cart;
import com.cts.dbms.exception.DuplicateResourceException;
import com.cts.dbms.exception.InvalidRequestException;
import com.cts.dbms.exception.ResourceNotFoundException;
import com.cts.dbms.repository.CartRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private BookClient bookClient;
    
    @Autowired
    private AdminServiceClient adminServiceClient;

    public List<Cart> getCartByUserId(Long userId) {
        List<Cart> cartItems = cartRepository.findByUserId(userId);
        if (cartItems.isEmpty()) {
            throw new ResourceNotFoundException("No cart items found for user ID: " + userId);
        }
        return cartItems;
    }

    public Cart getCartItemOrThrow(Long userId, Long bookId) {
        return cartRepository.findByUserIdAndBookId(userId, bookId)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Cart item not found for user ID: " + userId + ", book ID: " + bookId));
    }

    public boolean isBookInCart(Long userId, Long bookId) {
        return cartRepository.existsByUserIdAndBookId(userId, bookId);
    }

    public Cart addToCart(Long userId, Long bookId, Integer quantity) {
        if (quantity == null || quantity <= 0) {
            throw new InvalidRequestException("Quantity must be greater than zero");
        }

        if (isBookInCart(userId, bookId)) {
            throw new DuplicateResourceException("Book already exists in cart for user ID: " + userId);
        }

        BookDTO book = bookClient.getBookById(bookId.toString());
        if (book == null || book.getBookId() == null) {
            throw new ResourceNotFoundException("Book not found for ID: " + bookId);
        }

        Cart cart = new Cart();
        cart.setUserId(userId);
        cart.setBookId(bookId);
        cart.setQuantity(quantity);

        return cartRepository.save(cart);
    }

    public void updateCartItemQuantity(Long userId, Long bookId, Integer newQuantity) {
        if (newQuantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero");
        }

        Cart cart = getCartItemOrThrow(userId, bookId);
        cart.setQuantity(newQuantity);
        cartRepository.save(cart);
    }

    public void removeFromCart(Long userId, Long bookId) {
        Cart cart = getCartItemOrThrow(userId, bookId);
        cartRepository.delete(cart);
    }

    public void clearCart(Long userId) {
        cartRepository.deleteByUserId(userId);
    }

    public Double calculateCartTotal(Long userId) {
        List<Cart> cartItems = cartRepository.findByUserId(userId);
        return cartItems.stream()
                .map(item -> item.getQuantity() * getBookPrice(item.getBookId()))
                .reduce(0.0, Double::sum);
    }

    private Double getBookPrice(Long bookId) {
        BookDTO book = bookClient.getBookById(bookId.toString());
        if (book == null || book.getBookId() == null) {
            throw new ResourceNotFoundException("Book not found for ID: " + bookId);
        }

        Double price = book.getPrice();
        if (price == 0.0) {
            throw new InvalidRequestException("Price not available for book ID: " + bookId);
        }

        return price;
    }

    public CartDTO convertToCartDTO(Cart cart) {
        BookDTO book = bookClient.getBookById(cart.getBookId().toString());
        if (book == null || book.getBookId() == null) {
            throw new ResourceNotFoundException("Book not found for ID: " + cart.getBookId());
        }

        double bookTotalPrice = book.getPrice() * cart.getQuantity();

        return new CartDTO(
            cart.getId(),
            cart.getUserId(),
            cart.getBookId(),
            cart.getQuantity(),
            book.getBookName(),
            book.getImage(),
            book.getAuthor(),
            book.getPrice(),
            0.0, // discount
            book.getPrice(), // discounted price
            bookTotalPrice
        );
    }

    public List<CartDTO> getEnrichedCart(Long userId) {
        List<Cart> cartItems = cartRepository.findByUserId(userId);
        if (cartItems.isEmpty()) {
            throw new ResourceNotFoundException("No cart items found for user ID: " + userId);
        }

        return cartItems.stream()
                        .map(this::convertToCartDTO)
                        .collect(Collectors.toList());
    }

public OrderSummaryDTO getCartSummary(Long userId) {
    List<Cart> cartItems = cartRepository.findByUserId(userId);
    if (cartItems.isEmpty()) {
        throw new ResourceNotFoundException("No cart items found for user ID: " + userId);
    }

    int totalItems = cartItems.size();
    double totalBookPrice = cartItems.stream()
        .mapToDouble(item -> {
            BookDTO book = bookClient.getBookById(item.getBookId().toString());
            Double price = book.getPrice();
            if (book == null || price == null) {
                throw new InvalidRequestException("Invalid book or missing price for book ID: " + item.getBookId());
            }
            return book.getPrice() * item.getQuantity();
        })
        .sum();

    double shippingFee = totalBookPrice >= 1000 ? 0 : 100;
       double amountToPay = totalBookPrice + shippingFee;

       return new OrderSummaryDTO(totalItems, totalBookPrice, shippingFee, amountToPay);
   }

    public List<CartDTO> getCartBooksWithDetails(Long userId) {
        List<Cart> cartItems = cartRepository.findByUserId(userId);
        if (cartItems.isEmpty()) {
            return new ArrayList<>();
        }
        
        // Get book IDs
        List<Long> bookIds = cartItems.stream()
            .map(Cart::getBookId)
            .collect(Collectors.toList());
        
        try {
            // Get book details from AdminService
            List<BookDTO> books = adminServiceClient.getBooksByIds(bookIds);
            
            // Convert to CartDTO with full details
            return cartItems.stream()
                .map(cart -> {
                    BookDTO book = books.stream()
                        .filter(b -> Long.valueOf(b.getBookId()).equals(cart.getBookId()))
                        .findFirst()
                        .orElse(null);
                    
                    if (book == null) {
                        return null;
                    }
                    
                    double bookTotalPrice = book.getPrice() * cart.getQuantity();
                    
                    return new CartDTO(
                        cart.getId(),
                        cart.getUserId(),
                        cart.getBookId(),
                        cart.getQuantity(),
                        book.getBookName(),
                        book.getImage(),
                        book.getAuthor(),
                        book.getPrice(),
                        book.getDiscount(),
                        book.getDiscountedPrice(),
                        bookTotalPrice
                    );
                })
                .filter(dto -> dto != null)
                .collect(Collectors.toList());
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }


}