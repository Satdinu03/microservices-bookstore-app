package com.cts.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.cts.dto.BookDTO;
import com.cts.entity.Book;
import com.cts.feign.InventoryFeignClient;
import com.cts.repository.BookRepository;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BookService {
    @Autowired
    private final BookRepository bookRepository;
    
    @Autowired
    private final InventoryFeignClient inventoryFeignClient;
    public BookDTO addBook(BookDTO dto) {
        log.info("Creating book: {} with stock quantity: {}", dto.getName(), dto.getStock_id());
        
        // Validate required fields
        if (dto.getName() == null || dto.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Book name is required");
        }
        if (dto.getAuthor() == null || dto.getAuthor().trim().isEmpty()) {
            throw new IllegalArgumentException("Author is required");
        }
        if (dto.getPrice() == null || dto.getPrice() <= 0) {
            throw new IllegalArgumentException("Valid price is required");
        }
        
        // Extract stock quantity from frontend
        int stockQuantity = dto.getStock_id() != null ? dto.getStock_id().intValue() : 0;
        
        try {
            // Step 1: Create inventory first and get inventory table ID
            Long inventoryTableId = inventoryFeignClient.createInventory(stockQuantity);
            log.info("Created inventory with ID: {}", inventoryTableId);
            
            // Step 2: Save book with inventory table ID reference
            Book book = mapToEntity(dto);
            book.setStock_id(inventoryTableId); // Store inventory table ID for cascading
            Book savedBook = bookRepository.save(book);
            
            // Step 3: Update inventory with book ID for bidirectional relationship
            inventoryFeignClient.updateInventoryBookId(inventoryTableId, savedBook.getId());
            
            log.info("Book created successfully with ID: {} and inventory ID: {}", savedBook.getId(), inventoryTableId);
            return mapToDTO(savedBook);
            
        } catch (Exception e) {
            log.error("Failed to create book with cascading inventory: {}", e.getMessage());
            throw new RuntimeException("Book creation failed: " + e.getMessage());
        }
    }

    
    public BookDTO getBookById(Long id) {
        return bookRepository.findById(id)
                .map(this::mapToDTO)
                .orElse(null);
    }


    public List<BookDTO> getAllBooks() {
        List<Book> list = bookRepository.findAll();
        List<BookDTO> dto = new ArrayList<>();
        
        for(Book b : list)
        {
        	dto.add(mapToDTO(b));
        }
        
        return dto;
    }
    public BookDTO updateBook(Long id, BookDTO dto) {
        Book book = bookRepository.findById(id).orElse(null);
        if (book == null) return null;

        book.setName(dto.getName());
        book.setAuthor(dto.getAuthor());
        book.setPrice(dto.getPrice());
        book.setGenre(dto.getGenre());
        book.setDescription(dto.getDescription());
        book.setImage(dto.getImage());
        
        // Handle stock update with proper cascading
        if (dto.getStock_id() != null) {
            int newQuantity = dto.getStock_id().intValue(); // Frontend sends quantity
            
            try {
                // Update existing inventory quantity using the book ID
                inventoryFeignClient.syncBookStock(id, newQuantity);
                log.info("Updated inventory quantity to {} for book ID: {}", newQuantity, id);
                
                // Keep the same inventory table ID reference (no change to stock_id)
                // book.setStock_id() is not called here - it stays the same
                
            } catch (Exception e) {
                log.error("Failed to update inventory for book {}: {}", id, e.getMessage());
                // Don't throw exception, just log the error and continue with book update
                log.warn("Continuing with book update without inventory sync");
            }
        }

        return mapToDTO(bookRepository.save(book));
    }

    
    public BookDTO deleteBook(Long id) {
    	Book book = bookRepository.findById(id).get();
        bookRepository.deleteById(id);
        
        return mapToDTO(book);
    }    private BookDTO mapToDTO(Book book) {
        return BookDTO.builder()
                .id(book.getId())
                .name(book.getName())
                .author(book.getAuthor())
                .price(book.getPrice())
                .genre(book.getGenre())
                .description(book.getDescription())
                .image(book.getImage())
                .stock_id(book.getStock_id())
                .build();
    }    private Book mapToEntity(BookDTO dto) {
        return Book.builder()
                .id(dto.getId())
                .name(dto.getName())
                .author(dto.getAuthor())
                .price(dto.getPrice())
                .genre(dto.getGenre())
                .description(dto.getDescription())
                .image(dto.getImage())
                .stock_id(dto.getStock_id())
                .build();
    }

    	public List<BookDTO> filterBooks(String title, String author, String genre, Double minPrice, Double maxPrice) {
        return bookRepository.findAll().stream()
                .filter(book -> title == null || book.getName().toLowerCase().contains(title.toLowerCase()))
                .filter(book -> author == null || book.getAuthor().equalsIgnoreCase(author))
                .filter(book -> genre == null || book.getGenre().equalsIgnoreCase(genre))
                .filter(book -> minPrice == null || book.getPrice() >= minPrice)
                .filter(book -> maxPrice == null || book.getPrice() <= maxPrice)
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    	}
    	
    	public List<BookDTO> getLatestBooks(int limit) {
        return bookRepository.findAll().stream()
                .sorted((b1, b2) -> Long.compare(b2.getId(), b1.getId())) // Sort by ID descending (latest first)
                .limit(limit)
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<BookDTO> getBooksByIds(List<Long> bookIds) {
        log.info("Fetching {} books by IDs", bookIds.size());
        return bookRepository.findAllById(bookIds).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }
}
