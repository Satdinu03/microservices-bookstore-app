import { API_CONFIG } from '../config/api';

const API_BASE_URL = API_CONFIG.INVENTORY_BASE_URL || 'http://localhost:9092/inventory';

class InventoryService {

  async getLowStockItems() {
    try {
      const response = await fetch(`${API_BASE_URL}/low-stock`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching low stock items:', error);
      throw error;
    }
  }

  async getOutOfStockItems() {
    try {
      const response = await fetch(`${API_BASE_URL}/out-of-stock`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching out of stock items:', error);
      throw error;
    }
  }

  async checkInventory(bookId) {
    try {
      const response = await fetch(`${API_BASE_URL}/check/${bookId}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          return null; // No inventory found for this book
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error checking inventory:', error);
      throw error;
    }
  } 

  async addInventory(inventoryData) {
    try {
      const payload = {
        bookId: inventoryData.bookId,
        quantity: inventoryData.quantity || 0
      };
      
      const response = await fetch(`${API_BASE_URL}/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json(); // Return the inventory object with inventoryId
    } catch (error) {
      console.error('Error adding inventory:', error);
      throw error;
    }
  }

  async syncBookStock(bookId, stockQuantity) {
    try {
      const url = new URL(`${API_BASE_URL}/sync`);
      url.searchParams.append('bookId', bookId);
      url.searchParams.append('stockQuantity', stockQuantity);
      
      const response = await fetch(url, {
        method: 'POST',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.text();
    } catch (error) {
      console.error('Error syncing book stock:', error);
      throw error;
    }
  }

  async deleteBookStock(bookId) {
    try {
      const url = new URL(`${API_BASE_URL}/delete`);
      url.searchParams.append('bookId', bookId);
      
      const response = await fetch(url, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.text();
    } catch (error) {
      console.error('Error deleting book stock:', error);
      throw error;
    }
  }

  async deleteByInventoryId(inventoryId) {
    try {
      const response = await fetch(`${API_BASE_URL}/delete-by-id/${inventoryId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.text();
    } catch (error) {
      console.error('Error deleting inventory by ID:', error);
      throw error;
    }
  }

  async reduceStockBatch(orderItems) {
    try {
      const response = await fetch(`${API_BASE_URL}/batch-purchase`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderItems),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.text();
    } catch (error) {
      console.error('Error reducing stock:', error);
      throw error;
    }
  }

  async healthCheck() {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.text();
    } catch (error) {
      console.error('Error checking inventory service health:', error);
      throw error;
    }
  }
}

export default new InventoryService();
