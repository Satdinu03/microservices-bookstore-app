package com.cts.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.cts.dto.BookDTO;
import com.cts.service.BookService;

import java.util.List;

@RestController
@RequestMapping("/books")
@RequiredArgsConstructor
@Slf4j
public class BookController {    @Autowired
    private BookService bookService;

    @PostMapping("/addbook")
    public BookDTO addBook(@RequestBody BookDTO dto) {
        return bookService.addBook(dto);
    }

    @GetMapping("/book/{id}")
    public BookDTO getBookById(@PathVariable Long id) {
        log.info("Fetching book with ID: {}", id);
        BookDTO book = bookService.getBookById(id);
        if (book == null) {
            log.warn("Book not found with ID: {}", id);
        }
        return book;
    }

    @GetMapping
    public List<BookDTO> getAllBooks() {
        return bookService.getAllBooks();
    }

    @PutMapping("/modbook/{id}")
    public BookDTO updateBook(@PathVariable Long id, @RequestBody BookDTO dto) {
        return bookService.updateBook(id, dto);
    }

    @DeleteMapping("/delbook/{id}")
    public BookDTO deleteBook(@PathVariable Long id) {
        return bookService.deleteBook(id);
    }

    @GetMapping("/filter")
    public List<BookDTO> filterBooks(
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String author,
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) Double min,
            @RequestParam(required = false) Double max
    ) {
        return bookService.filterBooks(title, author, genre, min, max);
    }
    
    @GetMapping("/latest")
    public List<BookDTO> getLatestBooks(@RequestParam(defaultValue = "10") int limit) {
        return bookService.getLatestBooks(limit);
    }

    @PostMapping("/batch")
    public List<BookDTO> getBooksByIds(@RequestBody List<Long> bookIds) {
        log.info("Fetching books for IDs: {}", bookIds);
        return bookService.getBooksByIds(bookIds);
    }
}
