import { API_CONFIG } from '../config/api';

const API_BASE_URL = API_CONFIG.USER_MANAGEMENT_BASE_URL;

class UserManagementService {
  // User endpoints
  async signupUser(userData) {
    const response = await fetch(`${API_BASE_URL}/user/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message);
    }
    
    return response.json();
  }

  async loginUser(credentials) {
    const response = await fetch(`${API_BASE_URL}/user/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
      credentials: 'include',
    });
    
    if (!response.ok) {
      try {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Invalid username or password');
      } catch {
        throw new Error('Invalid username or password');
      }
    }
    
    return response.json();
  }

  // Admin endpoints
  async signupAdmin(adminData) {
    const response = await fetch(`${API_BASE_URL}/admin/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(adminData),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message);
    }
    
    return response.json();
  }

  async loginAdmin(credentials) {
    const response = await fetch(`${API_BASE_URL}/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
      credentials: 'include',
    });
    
    if (!response.ok) {
      try {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Invalid username or password');
      } catch {
        throw new Error('Invalid username or password');
      }
    }
    
    return response.json();
  }

  // Get user by email
  async getUserByEmail(email) {
    const response = await fetch(`${API_BASE_URL}/user/email/${encodeURIComponent(email)}`, {
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('User not found');
    }
    
    return response.json();
  }

  // Get admin by email
  async getAdminByEmail(email) {
    const response = await fetch(`${API_BASE_URL}/admin/email/${encodeURIComponent(email)}`, {
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Admin not found');
    }
    
    return response.json();
  }

  // Get user by ID
  async getUserById(id) {
    const response = await fetch(`${API_BASE_URL}/user/${id}`, {
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('User not found');
    }
    
    return response.json();
  }

  // Update user
  async updateUser(id, userData) {
    const response = await fetch(`${API_BASE_URL}/user/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
      credentials: 'include',
    });
    
    if (!response.ok) {
      if (response.status === 409) {
        throw new Error('Phone number already exists');
      }
      throw new Error('Update failed');
    }
    
    return response.json();
  }
}

export default new UserManagementService();