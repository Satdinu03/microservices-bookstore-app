package com.cts.dbms.service;

import com.cts.dbms.client.AdminServiceClient;
import com.cts.dbms.client.BookClient;
import com.cts.dbms.dto.BookDTO;
import com.cts.dbms.dto.CartDTO;
import com.cts.dbms.dto.OrderSummaryDTO;
import com.cts.dbms.entity.Cart;
import com.cts.dbms.exception.DuplicateResourceException;
import com.cts.dbms.exception.InvalidRequestException;
import com.cts.dbms.exception.ResourceNotFoundException;
import com.cts.dbms.repository.CartRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CartServiceTest {

    @Mock
    private CartRepository cartRepository;

    @Mock
    private BookClient bookClient;

    @Mock
    private AdminServiceClient adminServiceClient;

    @InjectMocks
    private CartService cartService;

    private Cart testCart;
    private BookDTO testBook;

    @BeforeEach
    void setUp() {
        testCart = new Cart();
        testCart.setId(1L);
        testCart.setUserId(1L);
        testCart.setBookId(1L);
        testCart.setQuantity(2);

        testBook = new BookDTO();
        testBook.setBookId("1");
        testBook.setBookName("Test Book");
        testBook.setAuthor("Test Author");
        testBook.setPrice(29.99);
        testBook.setImage("test.jpg");
    }

    @Test
    void getCartByUserId_ExistingItems_ShouldReturnCartItems() {
        List<Cart> cartItems = Arrays.asList(testCart);
        when(cartRepository.findByUserId(1L)).thenReturn(cartItems);

        List<Cart> result = cartService.getCartByUserId(1L);

        assertEquals(1, result.size());
        assertEquals(testCart, result.get(0));
    }

    @Test
    void getCartByUserId_NoItems_ShouldThrowException() {
        when(cartRepository.findByUserId(1L)).thenReturn(Collections.emptyList());

        assertThrows(ResourceNotFoundException.class,
                () -> cartService.getCartByUserId(1L));
    }

    @Test
    void isBookInCart_BookExists_ShouldReturnTrue() {
        when(cartRepository.existsByUserIdAndBookId(1L, 1L)).thenReturn(true);

        boolean result = cartService.isBookInCart(1L, 1L);

        assertTrue(result);
    }

    @Test
    void addToCart_ValidRequest_ShouldAddSuccessfully() {
        when(cartRepository.existsByUserIdAndBookId(1L, 1L)).thenReturn(false);
        when(bookClient.getBookById("1")).thenReturn(testBook);
        when(cartRepository.save(any(Cart.class))).thenReturn(testCart);

        Cart result = cartService.addToCart(1L, 1L, 2);

        assertNotNull(result);
        verify(cartRepository).save(any(Cart.class));
    }

    @Test
    void addToCart_InvalidQuantity_ShouldThrowException() {
        assertThrows(InvalidRequestException.class,
                () -> cartService.addToCart(1L, 1L, 0));
    }

    @Test
    void addToCart_BookAlreadyInCart_ShouldThrowException() {
        when(cartRepository.existsByUserIdAndBookId(1L, 1L)).thenReturn(true);

        assertThrows(DuplicateResourceException.class,
                () -> cartService.addToCart(1L, 1L, 2));
    }

    @Test
    void updateCartItemQuantity_ValidRequest_ShouldUpdateSuccessfully() {
        when(cartRepository.findByUserIdAndBookId(1L, 1L)).thenReturn(Optional.of(testCart));

        assertDoesNotThrow(() -> cartService.updateCartItemQuantity(1L, 1L, 3));
        verify(cartRepository).save(testCart);
        assertEquals(3, testCart.getQuantity());
    }

    @Test
    void removeFromCart_ExistingItem_ShouldRemoveSuccessfully() {
        when(cartRepository.findByUserIdAndBookId(1L, 1L)).thenReturn(Optional.of(testCart));

        assertDoesNotThrow(() -> cartService.removeFromCart(1L, 1L));
        verify(cartRepository).delete(testCart);
    }

    @Test
    void clearCart_ShouldDeleteAllItems() {
        cartService.clearCart(1L);

        verify(cartRepository).deleteByUserId(1L);
    }

    @Test
    void calculateCartTotal_ShouldReturnCorrectTotal() {
        List<Cart> cartItems = Arrays.asList(testCart);
        when(cartRepository.findByUserId(1L)).thenReturn(cartItems);
        when(bookClient.getBookById("1")).thenReturn(testBook);

        Double result = cartService.calculateCartTotal(1L);

        assertEquals(59.98, result, 0.01);
    }

    @Test
    void getCartSummary_ValidCart_ShouldReturnSummary() {
        List<Cart> cartItems = Arrays.asList(testCart);
        when(cartRepository.findByUserId(1L)).thenReturn(cartItems);
        when(bookClient.getBookById("1")).thenReturn(testBook);

        OrderSummaryDTO result = cartService.getCartSummary(1L);

        assertNotNull(result);
        assertEquals(1, result.getTotalItems());
        assertEquals(59.98, result.getTotalBookPrice(), 0.01);
    }
}