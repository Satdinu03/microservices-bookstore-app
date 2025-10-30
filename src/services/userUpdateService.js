import { API_CONFIG } from '../config/api';

const API_BASE_URL = API_CONFIG.USER_MANAGEMENT_BASE_URL;

class UserUpdateService {
  // Update user phone number from external microservice
  async updateUserPhone(userId, phoneNumber) {
    const response = await fetch(`${API_BASE_URL}/user/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phoneNumber: phoneNumber
      }),
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Failed to update phone number');
    }
    
    return response.json();
  }

  // Update admin phone number from external microservice
  async updateAdminPhone(adminId, phoneNumber) {
    const response = await fetch(`${API_BASE_URL}/admin/${adminId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phoneNumber: phoneNumber
      }),
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Failed to update phone number');
    }
    
    return response.json();
  }
}

export default new UserUpdateService();