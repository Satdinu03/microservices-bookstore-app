import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import userManagementService from '../../services/userManagementService';
import { API_CONFIG } from '../../config/api';

const Profile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({ name: '', email: '', phoneNumber: '', addressLine1: '', addressLine2: '', city: '', state: '', zip: '' });
  const [draft, setDraft] = useState(profile);
  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const loadProfile = async () => {
      if (!user?.id) return;
      
      try {
        setLoading(true);
        const userProfile = await userManagementService.getUserById(user.id);
        
        // Get address info from UserService if infoId exists
        let addressInfo = { addressLine1: '', addressLine2: '', city: '', state: '', zip: '' };
        if (userProfile.infoId) {
          try {
            const response = await fetch(`${API_CONFIG.USER_INFO_BASE_URL}/users/${userProfile.infoId}`);
            if (response.ok) {
              const text = await response.text();
              if (text) {
                const addressData = JSON.parse(text);
                addressInfo = {
                  addressLine1: addressData.address || '',
                  addressLine2: addressData.landmark || '',
                  city: addressData.city || '',
                  state: addressData.state || '',
                  zip: addressData.zip || ''
                };
              }
            }
          } catch (e) {
            console.warn('Failed to load address info:', e);
          }
        }
        
        const profileData = {
          name: userProfile.fullName || '',
          email: userProfile.email || '',
          phoneNumber: userProfile.phoneNumber || '',
          ...addressInfo
        };
        
        setProfile(profileData);
        setDraft(profileData);
      } catch (error) {
        console.error('Failed to load profile:', error);
        setStatus('Failed to load profile');
        setTimeout(() => setStatus(''), 3000);
      } finally {
        setLoading(false);
      }
    };
    
    loadProfile();
  }, [user?.id]);

  const startEdit = () => { setDraft(profile); setIsEditing(true); setErrors({}); };
  const cancelEdit = () => { setDraft(profile); setIsEditing(false); setErrors({}); };

  const validateField = (name, value) => {
    const newErrors = { ...errors };
    
    switch (name) {
      case 'name':
        if (!value.trim()) {
          newErrors.name = 'Name is required';
        } else if (!/^[a-zA-Z\s]+$/.test(value)) {
          newErrors.name = 'Name can only contain letters and spaces';
        } else {
          delete newErrors.name;
        }
        break;
      case 'phoneNumber':
        if (!value.trim()) {
          newErrors.phoneNumber = 'Phone number is required';
        } else if (!/^[0-9]{10}$/.test(value)) {
          newErrors.phoneNumber = 'Phone number must be exactly 10 digits';
        } else {
          delete newErrors.phoneNumber;
        }
        break;
      case 'addressLine1':
        if (!value.trim()) {
          newErrors.addressLine1 = 'Address is required';
        } else {
          delete newErrors.addressLine1;
        }
        break;
      case 'city':
        if (!value.trim()) {
          newErrors.city = 'City is required';
        } else if (!/^[a-zA-Z\s]+$/.test(value)) {
          newErrors.city = 'City can only contain letters and spaces';
        } else {
          delete newErrors.city;
        }
        break;
      case 'state':
        if (!value.trim()) {
          newErrors.state = 'State is required';
        } else if (!/^[a-zA-Z\s]+$/.test(value)) {
          newErrors.state = 'State can only contain letters and spaces';
        } else {
          delete newErrors.state;
        }
        break;
      case 'addressLine2':
        if (!value.trim()) {
          newErrors.addressLine2 = 'Landmark is required';
        } else if (!/^[a-zA-Z\s]+$/.test(value)) {
          newErrors.addressLine2 = 'Landmark can only contain letters and spaces';
        } else {
          delete newErrors.addressLine2;
        }
        break;
      case 'zip':
        if (!value.trim()) {
          newErrors.zip = 'ZIP code is required';
        } else if (!/^[0-9]{6}$/.test(value)) {
          newErrors.zip = 'ZIP code must be exactly 6 digits';
        } else {
          delete newErrors.zip;
        }
        break;
    }
    
    setErrors(newErrors);
  };

  const handleInputChange = (field, value) => {
    setDraft({ ...draft, [field]: value });
    validateField(field, value);
  };

  const saveAll = async () => {
    if (!user?.id) return;
    
    // Validate all fields before saving
    const fieldsToValidate = ['name', 'phoneNumber', 'addressLine1', 'city', 'state', 'addressLine2', 'zip'];
    const newErrors = {};
    
    fieldsToValidate.forEach(field => {
      const value = draft[field] || '';
      switch (field) {
        case 'name':
          if (!value.trim()) {
            newErrors.name = 'Name is required';
          } else if (!/^[a-zA-Z\s]+$/.test(value)) {
            newErrors.name = 'Name can only contain letters and spaces';
          }
          break;
        case 'phoneNumber':
          if (!value.trim()) {
            newErrors.phoneNumber = 'Phone number is required';
          } else if (!/^[0-9]{10}$/.test(value)) {
            newErrors.phoneNumber = 'Phone number must be exactly 10 digits';
          }
          break;
        case 'addressLine1':
          if (!value.trim()) {
            newErrors.addressLine1 = 'Address is required';
          }
          break;
        case 'city':
          if (!value.trim()) {
            newErrors.city = 'City is required';
          } else if (!/^[a-zA-Z\s]+$/.test(value)) {
            newErrors.city = 'City can only contain letters and spaces';
          }
          break;
        case 'state':
          if (!value.trim()) {
            newErrors.state = 'State is required';
          } else if (!/^[a-zA-Z\s]+$/.test(value)) {
            newErrors.state = 'State can only contain letters and spaces';
          }
          break;
        case 'addressLine2':
          if (!value.trim()) {
            newErrors.addressLine2 = 'Landmark is required';
          } else if (!/^[a-zA-Z\s]+$/.test(value)) {
            newErrors.addressLine2 = 'Landmark can only contain letters and spaces';
          }
          break;
        case 'zip':
          if (!value.trim()) {
            newErrors.zip = 'ZIP code is required';
          } else if (!/^[0-9]{6}$/.test(value)) {
            newErrors.zip = 'ZIP code must be exactly 6 digits';
          }
          break;
      }
    });
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      setStatus('Please fill all required fields correctly');
      setTimeout(() => setStatus(''), 3000);
      return;
    }
    
    try {
      setStatus('Saving...');
      
      const userProfile = await userManagementService.getUserById(user.id);
      
      // Update UserManagement name and phone number
      await userManagementService.updateUser(user.id, {
        fullName: draft.name,
        phoneNumber: draft.phoneNumber || null
      });
      
      // Update UserService data for address
      const addressData = {
        user_id: user.id,
        address: draft.addressLine1,
        landmark: draft.addressLine2,
        city: draft.city,
        state: draft.state,
        zip: draft.zip
      };
      
      if (userProfile.infoId) {
        // Update existing address in UserService
        const response = await fetch(`${API_CONFIG.USER_INFO_BASE_URL}/users/${userProfile.infoId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(addressData)
        });
        if (!response.ok) {
          console.error('Failed to update address');
        }
      } else {
        // Create new address in UserService
        const response = await fetch(`${API_CONFIG.USER_INFO_BASE_URL}/users`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(addressData)
        });
        
        if (response.ok) {
          const newAddress = await response.json();
          // Update UserManagement with new infoId
          await userManagementService.updateUser(user.id, { infoId: newAddress.id });
        }
      }
      
      setProfile(draft);
      setStatus('Profile updated successfully');
      setTimeout(() => setStatus(''), 3000);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to save profile:', error);
      console.log('Error message:', error.message);
      
      // Check if it's a phone number conflict error
      if (error.message && error.message.includes('Phone number already exists')) {
        setStatus('Phone number already exists');
      } else {
        setStatus('Failed to save profile');
      }
      
      setTimeout(() => setStatus(''), 3000);
    }
  };

  const Row = ({ label, value }) => (
    <div className="flex items-start justify-between border-b py-3">
      <div className="w-40 text-sm text-gray-600">{label}</div>
      <div className="flex-1 text-gray-900">{value || <span className="text-gray-400">Not set</span>}</div>
    </div>
  );

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center py-8">
          <div className="text-lg">Loading profile...</div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">My Profile</h1>
        {!isEditing ? (
          <button onClick={startEdit} className="px-4 py-2 border border-yellow-400 text-yellow-700 rounded hover:bg-yellow-50">Edit</button>
        ) : (
          <div className="flex gap-2">
            <button onClick={saveAll} className="px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-black rounded">Save</button>
            <button onClick={cancelEdit} className="px-4 py-2 border rounded">Cancel</button>
          </div>
        )}
      </div>

      {!isEditing ? (
        <div className="space-y-1 bg-white p-6 rounded border">
          <Row label="Name" value={profile.name} />
          <Row label="Email" value={profile.email} />
          <Row label="Phone" value={profile.phoneNumber} />

          <div className="pt-2 pb-1 text-gray-700 font-semibold">Address</div>
          <Row label="Address" value={profile.addressLine1} />
          <Row label="Landmark" value={profile.addressLine2} />
          <Row label="City" value={profile.city} />
          <Row label="State" value={profile.state} />
          <Row label="ZIP" value={profile.zip} />

          {status && <span className="text-sm text-green-700 inline-block pt-2">{status}</span>}
        </div>
      ) : (
        <div className="space-y-3 bg-white p-6 rounded border">
          <div>
            <div className="text-sm text-gray-600">Name</div>
            <input 
              value={draft.name} 
              onChange={(e) => handleInputChange('name', e.target.value)} 
              placeholder="Enter your full name" 
              className={`mt-1 w-full border rounded px-3 py-2 ${errors.name ? 'border-red-500' : ''}`} 
            />
            {errors.name && <div className="text-red-500 text-sm mt-1">{errors.name}</div>}
          </div>
          <div>
            <div className="text-sm text-gray-600">Email</div>
            <input type="email" value={draft.email} readOnly className="mt-1 w-full border rounded px-3 py-2 bg-gray-50" />
          </div>
          <div>
            <div className="text-sm text-gray-600">Phone Number</div>
            <input 
              value={draft.phoneNumber} 
              onChange={(e) => handleInputChange('phoneNumber', e.target.value)} 
              placeholder="Enter your phone number (10 digits)" 
              className={`mt-1 w-full border rounded px-3 py-2 ${errors.phoneNumber ? 'border-red-500' : ''}`} 
            />
            {errors.phoneNumber && <div className="text-red-500 text-sm mt-1">{errors.phoneNumber}</div>}
          </div>

          <div className="pt-2 text-gray-700 font-semibold">Address</div>
          <div>
            <div className="text-sm text-gray-600">Address</div>
            <input 
              value={draft.addressLine1} 
              onChange={(e) => handleInputChange('addressLine1', e.target.value)} 
              placeholder="Street, house no." 
              className={`mt-1 w-full border rounded px-3 py-2 ${errors.addressLine1 ? 'border-red-500' : ''}`} 
            />
            {errors.addressLine1 && <div className="text-red-500 text-sm mt-1">{errors.addressLine1}</div>}
          </div>
          <div>
            <div className="text-sm text-gray-600">Landmark</div>
            <input 
              value={draft.addressLine2} 
              onChange={(e) => handleInputChange('addressLine2', e.target.value)} 
              placeholder="Area, landmark" 
              className={`mt-1 w-full border rounded px-3 py-2 ${errors.addressLine2 ? 'border-red-500' : ''}`} 
            />
            {errors.addressLine2 && <div className="text-red-500 text-sm mt-1">{errors.addressLine2}</div>}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <div className="text-sm text-gray-600">City</div>
              <input 
                value={draft.city} 
                onChange={(e) => handleInputChange('city', e.target.value)} 
                placeholder="City" 
                className={`mt-1 w-full border rounded px-3 py-2 ${errors.city ? 'border-red-500' : ''}`} 
              />
              {errors.city && <div className="text-red-500 text-sm mt-1">{errors.city}</div>}
            </div>
            <div>
              <div className="text-sm text-gray-600">State</div>
              <input 
                value={draft.state} 
                onChange={(e) => handleInputChange('state', e.target.value)} 
                placeholder="State" 
                className={`mt-1 w-full border rounded px-3 py-2 ${errors.state ? 'border-red-500' : ''}`} 
              />
              {errors.state && <div className="text-red-500 text-sm mt-1">{errors.state}</div>}
            </div>
            <div>
              <div className="text-sm text-gray-600">ZIP</div>
              <input 
                value={draft.zip} 
                onChange={(e) => handleInputChange('zip', e.target.value)} 
                placeholder="Postal code (6 digits)" 
                className={`mt-1 w-full border rounded px-3 py-2 ${errors.zip ? 'border-red-500' : ''}`} 
              />
              {errors.zip && <div className="text-red-500 text-sm mt-1">{errors.zip}</div>}
            </div>
          </div>

          {status && <span className="text-sm text-green-700 inline-block pt-2">{status}</span>}
        </div>
      )}
    </div>
  );
};

export default Profile; 