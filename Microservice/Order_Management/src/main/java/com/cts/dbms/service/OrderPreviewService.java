package com.cts.dbms.service;

import com.cts.dbms.dto.*;
import com.cts.dbms.client.BookClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderPreviewService {

    @Autowired
    private CartService cartService;

    @Autowired
    private BookClient bookClient;

    public OrderPreviewDTO buildPreviewFromCart(Long userId) {
        List<CartDTO> cartItems = cartService.getEnrichedCart(userId);

        List<BookItemDTO> bookItems = cartItems.stream().map(cart -> {
            double totalPrice = cart.getDiscountedPrice() * cart.getQuantity();
            BookItemDTO item = new BookItemDTO();
            item.setBookId(String.valueOf(cart.getBookId()));
            item.setName(cart.getBookName());
            item.setImageUrl(cart.getImage());
            item.setAuthor(cart.getAuthor());
            item.setQuantity(cart.getQuantity());
            item.setPricePerBook(cart.getDiscountedPrice());
            return item;
        }).collect(Collectors.toList());

        OrderSummaryDTO summary = cartService.getCartSummary(userId);

        return new OrderPreviewDTO(userId, bookItems, summary, new ShippingDetailsDTO(), null, "CART");
    }

    public OrderPreviewDTO buildPreviewFromBuyNow(Long bookId, Long userId) {
        BookDTO book = bookClient.getBookById(String.valueOf(bookId));

        if (book == null || book.getBookId() == null) {
            throw new RuntimeException("Book not found for ID: " + bookId);
        }

        BookItemDTO item = new BookItemDTO();
        item.setBookId(String.valueOf(book.getBookId()));
        item.setName(book.getBookName());
        item.setImageUrl(book.getImage());
        item.setAuthor(book.getAuthor());
        item.setQuantity(1);
        item.setPricePerBook(book.getDiscountedPrice());

        int shippingFee = book.getDiscountedPrice() >= 1000 ? 0 : 100;
        double totalAmount = book.getDiscountedPrice() + shippingFee;

        OrderSummaryDTO summary = new OrderSummaryDTO(
            1,
            book.getDiscountedPrice(),
            shippingFee,
            totalAmount
        );

        return new OrderPreviewDTO(userId, List.of(item), summary, new ShippingDetailsDTO(), null, "BUY_NOW");
    }

    public void clearCartAfterOrder(Long userId) {
        cartService.clearCart(userId);
    }
}