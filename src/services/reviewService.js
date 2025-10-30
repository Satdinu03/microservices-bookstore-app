// Review API service to interact with the microservice
import { API_CONFIG } from '../config/api';

const API_BASE_URL = API_CONFIG.REVIEW_BASE_URL;

class ReviewService {
  // Add a new review
  async addReview(reviewData) {
    try {
      const response = await fetch(`${API_BASE_URL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reviewData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      if (error.message.includes('Failed to fetch') || error.message.includes('ERR_CONNECTION_REFUSED')) {
        throw new Error('Review service is currently unavailable. Please try again later.');
      }
      console.error('Error adding review:', error);
      throw error;
    }
  }

  // Get reviews by book ID
  async getReviewsByBookId(bookId) {
    try {
      const response = await fetch(`${API_BASE_URL}/book/${bookId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      if (error.message.includes('Failed to fetch') || error.message.includes('ERR_CONNECTION_REFUSED') || error.name === 'TypeError') {
        console.warn('Review service unavailable, returning empty reviews');
        return [];
      }
      if (error.message.includes('404')) {
        console.log('No reviews found for book ID:', bookId);
        return [];
      }
      console.error('Error fetching reviews by book ID:', error);
      return [];
    }
  }

  // Admin: Get all reviews
  async getAllReviews() {
    try {
      const response = await fetch(`http://localhost:8080/api/admin/reviews/all`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching all reviews:', error);
      throw error;
    }
  }

  // Admin: Get reviews by book name and author
//   async getReviewsByBookNameAndAuthor(bookName, author) {
//     try {
//       const url = new URL(`${API_BASE_URL}/admin/reviews/book`);
//       url.searchParams.append('bookName', bookName);
//       url.searchParams.append('author', author);
      
//       const response = await fetch(url);
      
//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }
      
//       return await response.json();
//     } catch (error) {
//       console.error('Error fetching reviews by book name and author:', error);
//       throw error;
//     }
//   }

  // Update review
  async updateReview(reviewId, reviewData) {
    try {
      const response = await fetch(`${API_BASE_URL}/${reviewId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reviewData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      if (error.message.includes('Failed to fetch') || error.message.includes('ERR_CONNECTION_REFUSED')) {
        throw new Error('Review service is currently unavailable. Please try again later.');
      }
      console.error('Error updating review:', error);
      throw error;
    }
  }

  // Delete review
  async deleteReview(reviewId) {
    try {
      const response = await fetch(`${API_BASE_URL}/${reviewId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.text();
    } catch (error) {
      if (error.message.includes('Failed to fetch') || error.message.includes('ERR_CONNECTION_REFUSED')) {
        throw new Error('Review service is currently unavailable. Please try again later.');
      }
      console.error('Error deleting review:', error);
      throw error;
    }
  }

  // Check if user can review a book (hasn't reviewed it already)
  async canUserReviewBook(userId, bookId) {
    try {
      const response = await fetch(`${API_BASE_URL}/can-review/${userId}/${bookId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error checking if user can review:', error);
      return false; // Default to not allowing review if service is unavailable
    }
  }

  // Admin: Delete review by book ID and review ID
  async adminDeleteReview(bookId, reviewId) {
    try {
      const response = await fetch(`http://localhost:8080/api/admin/reviews/${bookId}/${reviewId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.text();
    } catch (error) {
      console.error('Error deleting review:', error);
      throw error;
    }
  }
}

export default new ReviewService();
