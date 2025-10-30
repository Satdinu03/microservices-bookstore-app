package com.cts.dbms.service;

import com.cts.dbms.client.BookClient;
import com.cts.dbms.client.AdminServiceClient;
import com.cts.dbms.dto.BookDTO;
import com.cts.dbms.dto.WishlistDTO;
import com.cts.dbms.entity.Wishlist;
import com.cts.dbms.exception.DuplicateResourceException;
import com.cts.dbms.exception.ResourceNotFoundException;
import com.cts.dbms.repository.WishlistRepository;


import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class WishlistService {
	private static final Logger logger = LoggerFactory.getLogger(WishlistService.class);
    
	@Autowired
    private WishlistRepository wishlistRepository;
	@Autowired
    private BookClient bookClient;
    
    @Autowired
    private AdminServiceClient adminServiceClient;

    // ✅ Add a book to the wishlist (if not already present)
	public WishlistDTO addBookToWishlist(Long userId, String bookId) {
		logger.info("Attempting to add book {} to wishlist for user {}", bookId, userId);
	    Wishlist wishlist;

	    if (isBookInWishlist(userId, bookId)) {
	    	logger.warn("Book {} already exists in wishlist for user {}", bookId, userId);
	        throw new DuplicateResourceException("Book already exists in wishlist for user ID: " + userId);
	    }

	    wishlist = new Wishlist(null, userId, bookId);
	    wishlist = wishlistRepository.save(wishlist);
	    logger.info("Book {} added to wishlist for user {}", bookId, userId);

	    // Return simple DTO without external API call
	    return new WishlistDTO(
	        wishlist.getId(),
	        wishlist.getUserId(),
	        wishlist.getBookId(),
	        "Book " + bookId, // Default name
	        "Unknown Author", // Default author
	        "", // Empty image
	        0.0 // Default price
	    );
	}

    // ✅ Check if a book is already in the wishlist
    public boolean isBookInWishlist(Long userId, String bookId) {
    	logger.info("Checking if book {} is already in the wishlist for user {}", bookId, userId);
        return wishlistRepository.existsByUserIdAndBookId(userId, bookId);
    }

    public List<Wishlist> getWishlistItems(Long userId) {
        logger.info("Fetching wishlist items for user {}", userId);
        return wishlistRepository.findByUserId(userId);
    }

    

    // ✅ Remove a book from the wishlist

    public void removeBookFromWishlist(Long userId, String bookId) {
        logger.info("Attempting to remove book {} from wishlist for user {}", bookId, userId);

        Wishlist wishlist = wishlistRepository.findByUserIdAndBookId(userId, bookId)
            .orElseThrow(() -> {
                logger.error("Wishlist item not found for user {} and book {}", userId, bookId);
                return new ResourceNotFoundException(
                    "Wishlist item not found for user ID: " + userId + ", book ID: " + bookId
                );
            });

        wishlistRepository.delete(wishlist);
        logger.info("Successfully removed book {} from wishlist for user {}", bookId, userId);
    }


    public void clearWishlist(Long userId) {
        logger.info("Clearing wishlist for user {}", userId);
        List<Wishlist> items = wishlistRepository.findByUserId(userId);
        wishlistRepository.deleteAll(items);
        logger.info("Wishlist cleared for user {}", userId);
    }


    public List<String> getBookIdsInWishlist(Long userId) {
        logger.info("Fetching book IDs from wishlist for user {}", userId);
        return wishlistRepository.findBookIdsByUserId(userId);
    }


    public WishlistDTO convertToWishlistDTO(Wishlist wishlist) {
        logger.debug("Converting wishlist entry to DTO for book {}", wishlist.getBookId());

        BookDTO book = bookClient.getBookById(wishlist.getBookId());
        if (book == null || book.getBookId() == null) {
            logger.error("Book not found for ID {}", wishlist.getBookId());
            throw new ResourceNotFoundException("Book not found for ID: " + wishlist.getBookId());
        }

        logger.debug("Book details fetched for conversion: {}", book);

        return new WishlistDTO(
            wishlist.getId(),
            wishlist.getUserId(),
            wishlist.getBookId(),
            book.getBookName(),
            book.getAuthor(),
            book.getImage(),
            book.getPrice()
        );
    }

    public List<WishlistDTO> getEnrichedWishlist(Long userId) {
        logger.info("Fetching enriched wishlist for user {}", userId);
        List<Wishlist> wishlistItems = wishlistRepository.findByUserId(userId);
        logger.debug("Found {} items in wishlist for user {}", wishlistItems.size(), userId);
        return wishlistItems.stream()
                            .map(wishlist -> new WishlistDTO(
                                wishlist.getId(),
                                wishlist.getUserId(),
                                wishlist.getBookId(),
                                "Book " + wishlist.getBookId(),
                                "Unknown Author",
                                "",
                                0.0
                            ))
                            .collect(Collectors.toList());
    }

    public Wishlist findWishlistItem(Long userId, String bookId) {
        logger.info("Attempting to find wishlist item for user {} and book {}", userId, bookId);

        return wishlistRepository.findByUserIdAndBookId(userId, bookId)
            .orElseThrow(() -> {
                logger.error("Wishlist item not found for user {} and book {}", userId, bookId);
                return new ResourceNotFoundException("Wishlist item not found for user " + userId + " and book " + bookId);
            });
    }

    public List<WishlistDTO> getWishlistBooksWithDetails(Long userId) {
        logger.info("Fetching wishlist books with details for user {}", userId);
        
        List<Wishlist> wishlistItems = wishlistRepository.findByUserId(userId);
        if (wishlistItems.isEmpty()) {
            return new ArrayList<>();
        }
        
        // Get book IDs
        List<Long> bookIds = wishlistItems.stream()
            .map(w -> Long.valueOf(w.getBookId()))
            .collect(Collectors.toList());
        
        try {
            // Get book details from AdminService
            List<BookDTO> books = adminServiceClient.getBooksByIds(bookIds);
            
            // Convert to WishlistDTO with full details
            return wishlistItems.stream()
                .map(wishlist -> {
                    BookDTO book = books.stream()
                        .filter(b -> Long.valueOf(b.getBookId()).equals(Long.valueOf(wishlist.getBookId())))
                        .findFirst()
                        .orElse(null);
                    
                    if (book == null) {
                        return null;
                    }
                    
                    return new WishlistDTO(
                        wishlist.getId(),
                        wishlist.getUserId(),
                        wishlist.getBookId(),
                        book.getBookName(),
                        book.getAuthor(),
                        book.getImage(),
                        book.getPrice()
                    );
                })
                .filter(dto -> dto != null)
                .collect(Collectors.toList());
        } catch (Exception e) {
            logger.error("Failed to fetch book details from AdminService: {}", e.getMessage());
            return new ArrayList<>();
        }
    }
 
}