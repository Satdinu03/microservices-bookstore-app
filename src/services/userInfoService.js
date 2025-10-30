import { API_CONFIG } from '../config/api';

const userInfoService = {
  getAddressByUserId: async (userId) => {
    try {
      console.log(`Making request to: ${API_CONFIG.USER_INFO_BASE_URL}/users/by-user-id/${userId}`);
      const response = await fetch(`${API_CONFIG.USER_INFO_BASE_URL}/users/by-user-id/${userId}`);
      
      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('User address not found');
        }
        throw new Error(`Failed to fetch address: ${response.status}`);
      }
      
      const text = await response.text();
      console.log('Response text:', text);
      
      if (!text || text.trim() === '') {
        throw new Error('Empty response from server');
      }
      
      return JSON.parse(text);
    } catch (error) {
      console.error('Error fetching address:', error);
      throw error;
    }
  }
};

export default userInfoService;