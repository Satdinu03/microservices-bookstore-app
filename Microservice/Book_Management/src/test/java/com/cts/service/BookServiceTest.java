package com.cts.service;

import com.cts.dto.BookDTO;
import com.cts.entity.Book;
import com.cts.feign.InventoryFeignClient;
import com.cts.repository.BookRepository;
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
class BookServiceTest {

    @Mock
    private BookRepository bookRepository;

    @Mock
    private InventoryFeignClient inventoryFeignClient;

    @InjectMocks
    private BookService bookService;

    private BookDTO testBookDTO;
    private Book testBook;

    @BeforeEach
    void setUp() {
        testBookDTO = BookDTO.builder()
                .id(1L)
                .name("Test Book")
                .author("Test Author")
                .price(29.99)
                .genre("Fiction")
                .description("Test Description")
                .image("test.jpg")
                .stock_id(10L)
                .build();

        testBook = Book.builder()
                .id(1L)
                .name("Test Book")
                .author("Test Author")
                .price(29.99)
                .genre("Fiction")
                .description("Test Description")
                .image("test.jpg")
                .stock_id(10L)
                .build();
    }

    @Test
    void addBook_ValidBook_ShouldCreateSuccessfully() {
        when(inventoryFeignClient.createInventory(10)).thenReturn(1L);
        when(bookRepository.save(any(Book.class))).thenReturn(testBook);

        BookDTO result = bookService.addBook(testBookDTO);

        assertNotNull(result);
        assertEquals("Test Book", result.getName());
        verify(inventoryFeignClient).createInventory(10);
        verify(inventoryFeignClient).updateInventoryBookId(1L, 1L);
    }

    @Test
    void addBook_NullName_ShouldThrowException() {
        testBookDTO.setName(null);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class,
                () -> bookService.addBook(testBookDTO));
        assertEquals("Book name is required", exception.getMessage());
    }

    @Test
    void addBook_EmptyAuthor_ShouldThrowException() {
        testBookDTO.setAuthor("");

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class,
                () -> bookService.addBook(testBookDTO));
        assertEquals("Author is required", exception.getMessage());
    }

    @Test
    void addBook_InvalidPrice_ShouldThrowException() {
        testBookDTO.setPrice(-5.0);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class,
                () -> bookService.addBook(testBookDTO));
        assertEquals("Valid price is required", exception.getMessage());
    }

    @Test
    void getBookById_ExistingBook_ShouldReturnBook() {
        when(bookRepository.findById(1L)).thenReturn(Optional.of(testBook));

        BookDTO result = bookService.getBookById(1L);

        assertNotNull(result);
        assertEquals("Test Book", result.getName());
    }

    @Test
    void getBookById_NonExistingBook_ShouldReturnNull() {
        when(bookRepository.findById(1L)).thenReturn(Optional.empty());

        BookDTO result = bookService.getBookById(1L);

        assertNull(result);
    }

    @Test
    void getAllBooks_ShouldReturnAllBooks() {
        List<Book> books = Arrays.asList(testBook);
        when(bookRepository.findAll()).thenReturn(books);

        List<BookDTO> result = bookService.getAllBooks();

        assertEquals(1, result.size());
        assertEquals("Test Book", result.get(0).getName());
    }

    @Test
    void updateBook_ExistingBook_ShouldUpdateSuccessfully() {
        when(bookRepository.findById(1L)).thenReturn(Optional.of(testBook));
        when(bookRepository.save(any(Book.class))).thenReturn(testBook);

        BookDTO result = bookService.updateBook(1L, testBookDTO);

        assertNotNull(result);
        verify(inventoryFeignClient).syncBookStock(1L, 10);
    }

    @Test
    void updateBook_NonExistingBook_ShouldReturnNull() {
        when(bookRepository.findById(1L)).thenReturn(Optional.empty());

        BookDTO result = bookService.updateBook(1L, testBookDTO);

        assertNull(result);
    }

    @Test
    void deleteBook_ShouldDeleteSuccessfully() {
        when(bookRepository.findById(1L)).thenReturn(Optional.of(testBook));

        BookDTO result = bookService.deleteBook(1L);

        assertNotNull(result);
        verify(bookRepository).deleteById(1L);
    }

    @Test
    void filterBooks_WithFilters_ShouldReturnFilteredBooks() {
        List<Book> books = Arrays.asList(testBook);
        when(bookRepository.findAll()).thenReturn(books);

        List<BookDTO> result = bookService.filterBooks("Test", "Test Author", "Fiction", 20.0, 50.0);

        assertEquals(1, result.size());
        assertEquals("Test Book", result.get(0).getName());
    }

    @Test
    void getLatestBooks_ShouldReturnLimitedBooks() {
        List<Book> books = Arrays.asList(testBook);
        when(bookRepository.findAll()).thenReturn(books);

        List<BookDTO> result = bookService.getLatestBooks(5);

        assertEquals(1, result.size());
    }

    @Test
    void getBooksByIds_ShouldReturnRequestedBooks() {
        List<Long> bookIds = Arrays.asList(1L);
        List<Book> books = Arrays.asList(testBook);
        when(bookRepository.findAllById(bookIds)).thenReturn(books);

        List<BookDTO> result = bookService.getBooksByIds(bookIds);

        assertEquals(1, result.size());
        assertEquals("Test Book", result.get(0).getName());
    }
}