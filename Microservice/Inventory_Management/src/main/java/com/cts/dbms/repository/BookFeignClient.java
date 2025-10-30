package com.cts.dbms.repository;

import com.cts.dbms.dto.BookDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@FeignClient(name = "BOOK-MANAGEMENT")
public interface BookFeignClient {

//    @GetMapping("/books/{id}")
//    BookDTO getBookById(@PathVariable("id") String id);
    @GetMapping("/books/book/{bookId}")
    BookDTO getBookById(@PathVariable String bookId);

    @PutMapping("/books/modbook/{bookId}")
    BookDTO updateBookStock(@PathVariable String bookId, @RequestBody BookDTO bookDTO);

    @GetMapping("/book/low-stock")
    List<BookDTO> getLowStockBooks();

    @PostMapping("/book/{id}/add-stock")
    void addBookStock(@PathVariable("id") String id, @RequestParam("quantity") int quantity);

    @GetMapping("/book")
    List<BookDTO> getAllBooks();
    
    @DeleteMapping("/book/delete/{id}")
    void deleteBook(@PathVariable("id") String id);
    
    
}
