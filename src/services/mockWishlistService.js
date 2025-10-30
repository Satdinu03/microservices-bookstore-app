// Mock wishlist service that simulates database operations
class MockWishlistService {
  constructor() {
    this.wishlistData = new Map(); // userId -> Set of bookIds
  }

  // Get all wishlist items for a user
  async getWishlistItems(userId) {
    await this.delay(100); // Simulate network delay
    const userWishlist = this.wishlistData.get(userId);
    if (!userWishlist || !(userWishlist instanceof Map)) {
      return [];
    }
    return Array.from(userWishlist.values());
  }

  // Add book to wishlist
  async addToWishlist(userId, bookId, bookDetails = null) {
    await this.delay(100);
    if (!this.wishlistData.has(userId)) {
      this.wishlistData.set(userId, new Map());
    }
    
    const userWishlist = this.wishlistData.get(userId);
    if (!(userWishlist instanceof Map)) {
      this.wishlistData.set(userId, new Map());
    }
    
    this.wishlistData.get(userId).set(bookId, {
      id: Date.now(),
      userId,
      bookId,
      bookDetails,
      addedDate: new Date().toISOString()
    });
    
    return {
      id: Date.now(),
      userId,
      bookId,
      addedDate: new Date().toISOString()
    };
  }

  // Remove book from wishlist
  async removeFromWishlist(userId, bookId) {
    await this.delay(100);
    const userWishlist = this.wishlistData.get(userId);
    if (userWishlist && userWishlist instanceof Map) {
      userWishlist.delete(bookId);
    }
    return 'Book removed from wishlist';
  }

  // Check if book is in wishlist
  async isInWishlist(userId, bookId) {
    await this.delay(50);
    const userWishlist = this.wishlistData.get(userId);
    return userWishlist && userWishlist instanceof Map && userWishlist.has(bookId);
  }

  // Clear entire wishlist
  async clearWishlist(userId) {
    await this.delay(100);
    this.wishlistData.delete(userId);
    return 'Wishlist cleared';
  }

  // Simulate network delay
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export default new MockWishlistService();