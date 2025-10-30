import { API_CONFIG } from '../config/api';

const API_BASE_URL = API_CONFIG.USER_MANAGEMENT_BASE_URL;

class ForgotPasswordService {
  async resetPassword(passwordData) {
    const response = await fetch(`${API_BASE_URL}/user/change-password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: passwordData.email,
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Password update failed');
    }
    
    return response.json();
  }
}

export default new ForgotPasswordService();