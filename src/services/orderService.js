import { API_CONFIG } from '../config/api';

const API_BASE_URL = `${API_CONFIG.ORDER_BASE_URL || 'http://localhost:9093'}`;

class OrderService {
  // Place order from preview
  async placeOrderFromPreview(orderPreview) {
    try {
      console.log('API URL:', `${API_BASE_URL}/api/order-preview/place`);
      console.log('Request data:', JSON.stringify(orderPreview, null, 2));
      
      const response = await fetch(`${API_BASE_URL}/api/order-preview/place`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderPreview),
        credentials: 'include',
      });
      
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`API Error (${response.status}): ${errorText}`);
      }
      
      const result = await response.json();
      console.log('API Success Response:', result);
      return result;
    } catch (error) {
      console.error('Order API call failed:', error);
      throw error;
    }
  }

  // Get orders by user
  async getOrdersByUser(userId) {
    const response = await fetch(`${API_BASE_URL}/orders/user/${userId}`, {
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch orders');
    }
    
    return response.json();
  }

  // Get order by ID
  async getOrderById(orderId) {
    const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch order details');
    }
    
    return response.json();
  }

  // Create order preview
  async createOrderPreview(orderData) {
    const response = await fetch(`${API_BASE_URL}/preview`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderData),
      credentials: 'include',
    });
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to create order preview');
    }
    
    return response.json();
  }
}

export default new OrderService();