package com.cts.dbms.service;

import com.cts.dbms.client.AdminServiceClient;
import com.cts.dbms.client.BookClient;
import com.cts.dbms.dto.BookDTO;
import com.cts.dbms.dto.WishlistDTO;
import com.cts.dbms.entity.Wishlist;
import com.cts.dbms.exception.DuplicateResourceException;
import com.cts.dbms.exception.ResourceNotFoundException;
import com.cts.dbms.repository.WishlistRepository;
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
class WishlistServiceTest {

    @Mock
    private WishlistRepository wishlistRepository;

    @Mock
    private BookClient bookClient;

    @Mock
    private AdminServiceClient adminServiceClient;

    @InjectMocks
    private WishlistService wishlistService;

    private Wishlist testWishlist;
    private BookDTO testBook;

    @BeforeEach
    void setUp() {
        testWishlist = new Wishlist(1L, 1L, "1");

        testBook = new BookDTO();
        testBook.setBookId("1");
        testBook.setBookName("Test Book");
        testBook.setAuthor("Test Author");
        testBook.setPrice(29.99);
        testBook.setImage("test.jpg");
    }

    @Test
    void addBookToWishlist_ValidRequest_ShouldAddSuccessfully() {
        when(wishlistRepository.existsByUserIdAndBookId(1L, "1")).thenReturn(false);
        when(wishlistRepository.save(any(Wishlist.class))).thenReturn(testWishlist);

        WishlistDTO result = wishlistService.addBookToWishlist(1L, "1");

        assertNotNull(result);
        assertEquals("1", result.getBookId());
        verify(wishlistRepository).save(any(Wishlist.class));
    }

    @Test
    void addBookToWishlist_BookAlreadyExists_ShouldThrowException() {
        when(wishlistRepository.existsByUserIdAndBookId(1L, "1")).thenReturn(true);

        assertThrows(DuplicateResourceException.class,
                () -> wishlistService.addBookToWishlist(1L, "1"));
    }

    @Test
    void isBookInWishlist_BookExists_ShouldReturnTrue() {
        when(wishlistRepository.existsByUserIdAndBookId(1L, "1")).thenReturn(true);

        boolean result = wishlistService.isBookInWishlist(1L, "1");

        assertTrue(result);
    }

    @Test
    void isBookInWishlist_BookNotExists_ShouldReturnFalse() {
        when(wishlistRepository.existsByUserIdAndBookId(1L, "1")).thenReturn(false);

        boolean result = wishlistService.isBookInWishlist(1L, "1");

        assertFalse(result);
    }

    @Test
    void getWishlistItems_ShouldReturnItems() {
        List<Wishlist> items = Arrays.asList(testWishlist);
        when(wishlistRepository.findByUserId(1L)).thenReturn(items);

        List<Wishlist> result = wishlistService.getWishlistItems(1L);

        assertEquals(1, result.size());
        assertEquals(testWishlist, result.get(0));
    }

    @Test
    void removeBookFromWishlist_ExistingItem_ShouldRemoveSuccessfully() {
        when(wishlistRepository.findByUserIdAndBookId(1L, "1")).thenReturn(Optional.of(testWishlist));

        assertDoesNotThrow(() -> wishlistService.removeBookFromWishlist(1L, "1"));
        verify(wishlistRepository).delete(testWishlist);
    }

    @Test
    void removeBookFromWishlist_NonExistingItem_ShouldThrowException() {
        when(wishlistRepository.findByUserIdAndBookId(1L, "1")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> wishlistService.removeBookFromWishlist(1L, "1"));
    }

    @Test
    void clearWishlist_ShouldDeleteAllItems() {
        List<Wishlist> items = Arrays.asList(testWishlist);
        when(wishlistRepository.findByUserId(1L)).thenReturn(items);

        wishlistService.clearWishlist(1L);

        verify(wishlistRepository).deleteAll(items);
    }

    @Test
    void getBookIdsInWishlist_ShouldReturnBookIds() {
        List<String> bookIds = Arrays.asList("1", "2");
        when(wishlistRepository.findBookIdsByUserId(1L)).thenReturn(bookIds);

        List<String> result = wishlistService.getBookIdsInWishlist(1L);

        assertEquals(2, result.size());
        assertTrue(result.contains("1"));
    }

    @Test
    void convertToWishlistDTO_ValidWishlist_ShouldConvertSuccessfully() {
        when(bookClient.getBookById("1")).thenReturn(testBook);

        WishlistDTO result = wishlistService.convertToWishlistDTO(testWishlist);

        assertNotNull(result);
        assertEquals("Test Book", result.getTitle());
        assertEquals("Test Author", result.getAuthor());
    }

    @Test
    void convertToWishlistDTO_BookNotFound_ShouldThrowException() {
        when(bookClient.getBookById("1")).thenReturn(null);

        assertThrows(ResourceNotFoundException.class,
                () -> wishlistService.convertToWishlistDTO(testWishlist));
    }

    @Test
    void getEnrichedWishlist_ShouldReturnEnrichedData() {
        List<Wishlist> items = Arrays.asList(testWishlist);
        when(wishlistRepository.findByUserId(1L)).thenReturn(items);

        List<WishlistDTO> result = wishlistService.getEnrichedWishlist(1L);

        assertEquals(1, result.size());
        assertEquals("Book 1", result.get(0).getTitle());
    }

    @Test
    void findWishlistItem_ExistingItem_ShouldReturnItem() {
        when(wishlistRepository.findByUserIdAndBookId(1L, "1")).thenReturn(Optional.of(testWishlist));

        Wishlist result = wishlistService.findWishlistItem(1L, "1");

        assertEquals(testWishlist, result);
    }

    @Test
    void findWishlistItem_NonExistingItem_ShouldThrowException() {
        when(wishlistRepository.findByUserIdAndBookId(1L, "1")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> wishlistService.findWishlistItem(1L, "1"));
    }

    @Test
    void getWishlistBooksWithDetails_ValidRequest_ShouldReturnDetails() {
        List<Wishlist> items = Arrays.asList(testWishlist);
        List<BookDTO> books = Arrays.asList(testBook);
        when(wishlistRepository.findByUserId(1L)).thenReturn(items);
        when(adminServiceClient.getBooksByIds(Arrays.asList(1L))).thenReturn(books);

        List<WishlistDTO> result = wishlistService.getWishlistBooksWithDetails(1L);

        assertEquals(1, result.size());
        assertEquals("Test Book", result.get(0).getTitle());
    }

    @Test
    void getWishlistBooksWithDetails_EmptyWishlist_ShouldReturnEmptyList() {
        when(wishlistRepository.findByUserId(1L)).thenReturn(Collections.emptyList());

        List<WishlistDTO> result = wishlistService.getWishlistBooksWithDetails(1L);

        assertTrue(result.isEmpty());
    }
}