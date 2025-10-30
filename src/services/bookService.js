import { API_CONFIG } from '../config/api';

const API_BASE_URL = API_CONFIG.ADMIN_BASE_URL || 'http://localhost:9091/books';

class BookService {
  // Get all books
  async getAllBooks() {
    const response = await fetch(`${API_BASE_URL}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch books');
    }
    
    return response.json();
  }

  // Get book by ID
  async getBookById(id) {
    const response = await fetch(`${API_BASE_URL}/book/${id}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch book');
    }
    
    return response.json();
  }

  // Get latest books
  async getLatestBooks(limit = 10) {
    const response = await fetch(`${API_BASE_URL}/latest?limit=${limit}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch latest books');
    }
    
    return response.json();
  }

  // Filter books
  async filterBooks(filters = {}) {
    const params = new URLSearchParams();
    
    if (filters.title) params.append('title', filters.title);
    if (filters.author) params.append('author', filters.author);
    if (filters.genre) params.append('genre', filters.genre);
    if (filters.min) params.append('min', filters.min);
    if (filters.max) params.append('max', filters.max);
    
    const response = await fetch(`${API_BASE_URL}/filter?${params.toString()}`);
    
    if (!response.ok) {
      throw new Error('Failed to filter books');
    }
    
    return response.json();
  }

  // Add new book
  async addBook(bookData) {
    const response = await fetch(`${API_BASE_URL}/addbook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bookData)
    });
    
    if (!response.ok) {
      throw new Error('Failed to add book');
    }
    
    return response.json();
  }

  // Update book
  async updateBook(id, bookData) {
    console.log('Updating book:', id, 'with data:', bookData);
    console.log('Using URL:', `${API_BASE_URL}/modbook/${id}`);
    
    const response = await fetch(`${API_BASE_URL}/modbook/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bookData)
    });
    
    console.log('Response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Update failed:', errorText);
      throw new Error('Failed to update book: ' + errorText);
    }
    
    return response.json();
  }

  // Delete book
  async deleteBook(id) {
    const response = await fetch(`${API_BASE_URL}/delbook/${id}`, {
      method: 'DELETE'
    });
    
    if (!response.ok) {
      throw new Error('Failed to delete book');
    }
    
    return response.json();
  }
}

export default new BookService();