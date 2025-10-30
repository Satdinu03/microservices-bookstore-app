import { API_CONFIG } from '../config/api';

const API_BASE_URL = API_CONFIG.WISHLIST_BASE_URL || 'http://localhost:8080/api/wishlist';

class WishlistService {
  // Get all wishlist items for a user
  async getWishlistItems(userId) {
    const response = await fetch(`${API_BASE_URL}/${userId}/books`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch wishlist items');
    }
    
    return response.json();
  }

  // Add book to wishlist
  async addToWishlist(userId, bookId) {
    const response = await fetch(`${API_BASE_URL}/${userId}/add/${bookId}`, {
      method: 'POST',
    });
    
    if (!response.ok) {
      throw new Error('Failed to add to wishlist');
    }
    
    return response.json();
  }

  // Remove book from wishlist
  async removeFromWishlist(userId, bookId) {
    const response = await fetch(`${API_BASE_URL}/${userId}/remove/${bookId}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error('Failed to remove from wishlist');
    }
    
    return response.text();
  }

  // Check if book is in wishlist
  async isInWishlist(userId, bookId) {
    try {
      const response = await fetch(`${API_BASE_URL}/${userId}/book/${bookId}`);
      if (!response.ok) {
        return false;
      }
      return await response.json();
    } catch (error) {
      return false;
    }
  }

  // Clear entire wishlist
  async clearWishlist(userId) {
    const response = await fetch(`${API_BASE_URL}/${userId}/clear`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error('Failed to clear wishlist');
    }
    
    return response.text();
  }

  // Get wishlist books with full details
  async getWishlistBooksWithDetails(userId) {
    const response = await fetch(`${API_BASE_URL}/${userId}/booksWithDetails`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch wishlist books with details');
    }
    
    return response.json();
  }
}

export default new WishlistService();