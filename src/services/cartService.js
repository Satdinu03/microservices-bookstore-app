import { API_CONFIG } from '../config/api';

const API_BASE_URL = API_CONFIG.CART_BASE_URL || 'http://localhost:8080/api/cart';

class CartService {
  
  async getCartItems(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/${userId}`, {
        credentials: 'include',
      });
      
      if (response.status === 404) {
        return [];
      }
      
      if (!response.ok) {
        throw new Error('Failed to fetch cart items');
      }
      
      return response.json();
    } catch (error) {
     
      if (error.message.includes('404') || error.message.includes('Not Found')) {
        return [];
      }
      console.warn('Cart service error:', error.message);
      return [];
    }
  }

  async addToCart(userId, bookId, quantity = 1) {
    const response = await fetch(`${API_BASE_URL}/add/${userId}/${bookId}/${quantity}`, {
      method: 'POST',
      credentials: 'include',
    });
    
    if (response.status === 409) {
      return this.updateQuantity(userId, bookId, quantity);
    }
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || 'Failed to add item to cart');
    }
    
    return response.json();
  }

  async updateQuantity(userId, bookId, quantity) {
    const response = await fetch(`${API_BASE_URL}/update?userId=${userId}&bookId=${bookId}&quantity=${quantity}`, {
      method: 'PUT',
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Failed to update quantity');
    }
    
    return response.text();
  }

  async removeFromCart(userId, bookId) {
    const response = await fetch(`${API_BASE_URL}/remove?userId=${userId}&bookId=${bookId}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Failed to remove item from cart');
    }
    
    return response.text();
  }

  async clearCart(userId) {
    const response = await fetch(`${API_BASE_URL}/clear/${userId}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Failed to clear cart');
    }
    
    return response.text();
  }

  // Get cart total
  async getCartTotal(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/total/${userId}`, {
        credentials: 'include',
      });
      
      if (response.status === 404) {
        // No cart found - return 0 total
        return { total: 0 };
      }
      
      if (!response.ok) {
        throw new Error('Failed to get cart total');
      }
      
      return response.json();
    } catch (error) {
      // Handle errors gracefully
      return { total: 0 };
    }
  }

  // Get cart summary
  async getCartSummary(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/summary/${userId}`, {
        credentials: 'include',
      });
      
      if (response.status === 404) {
        // No cart found - return empty summary
        return { items: [], total: 0, count: 0 };
      }
      
      if (!response.ok) {
        throw new Error('Failed to get cart summary');
      }
      
      return response.json();
    } catch (error) {
      // Handle errors gracefully
      return { items: [], total: 0, count: 0 };
    }
  }
}

export default new CartService();