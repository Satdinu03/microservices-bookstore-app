package com.cts.dbms.client;

import com.cts.dbms.dto.BookDTO;
import java.util.List;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "BOOK-MANAGEMENT") 
public interface BookClient {
    
	
	@GetMapping("/books")
	public List<BookDTO> getAllBooks();
    @GetMapping("/books/book/{id}")
    public BookDTO getBookById(@PathVariable("id") String id);
    
    @PostMapping("/books/batch")
    public List<BookDTO> getBooksByIds(@RequestBody List<Long> bookIds);
}
