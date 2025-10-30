import React, { useState, useEffect } from "react";
import BuyerDetailsForm from "./BuyerDetailsForm";
import BankLogoSection from "../Order/BankLogoSection";
import OrderSummaryTable from "../Order/OrderSummaryTable";
import { useLocation, useNavigate } from "react-router-dom";
import AddressCard from "./AddressCard";
import { useAuth } from '../../context/AuthContext';
import userManagementService from '../../services/userManagementService';
import userInfoService from '../../services/userInfoService';

const Buy = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const {
    orderItems,
    totalBookPrice,
    shippingFee,
    totalPrice,
  } = location.state || {};

  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerMobileNo: '',
    customerAddress: '',
    customerLandmark: '',
    selectedState: '',
    selectedCity: '',
    customerZipCode: '',
    customerCountry: 'India',
  });

  const [formError, setFormError] = useState('');
  const [userInfo, setUserInfo] = useState(null);
  const [addressInfo, setAddressInfo] = useState(null);

  // Fetch user data and pre-fill form
  useEffect(() => {
    const fetchUserData = async () => {
      if (!user?.email) return;
      
      try {
        console.log('Fetching user data for:', user.email);
        const userData = await userManagementService.getUserByEmail(user.email);
        console.log('User data received:', userData);
        setUserInfo(userData);
        
        // Pre-fill form with user data
        setFormData(prev => ({
          ...prev,
          customerName: userData.fullName || user.name || '',
          customerEmail: userData.email || user.email || '',
          customerMobileNo: userData.phoneNumber || ''
        }));
        
        // Try to fetch address data
        if (userData.id) {
          try {
            console.log('Fetching address data for user ID:', userData.id);
            const addressData = await userInfoService.getAddressByUserId(userData.id);
            console.log('Address data received:', addressData);
            
            if (addressData) {
              setAddressInfo({
                address: addressData.address || '',
                city: addressData.city || '',
                state: addressData.state || '',
                postalCode: addressData.zip || '',
                landmark: addressData.landmark || '',
                country: 'India'
              });
            }
          } catch (addressError) {
            console.log('Address fetch failed:', addressError.message);
            // No fallback - let user enter address manually
            setAddressInfo(null);
          }
        }
      } catch (error) {
        console.error('Failed to fetch user data:', error);
        // Set fallback data
        setFormData(prev => ({
          ...prev,
          customerName: user?.name || '',
          customerEmail: user?.email || ''
        }));
      }
    };
    
    fetchUserData();
  }, [user]);

  if (!orderItems || !totalPrice) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-red-600 text-lg font-semibold">
        No order data found.
      </div>
    );
  }

  const isFormValid = () => {
    for (const [key, value] of Object.entries(formData)) {
      if (value.trim() === '') {
        setFormError(`Please fill the required fields.`);
        return false;
      }
    }
    setFormError('');
    return true;
  };

  const handleContinueToReview = () => {
    if (!isFormValid()) return;

    navigate("/ordersummary", {
      state: {
        orderItems,
        totalBookPrice,
        shippingFee,
        totalPrice,
        buyerDetails: formData,
      },
    });
  };

  return (
    <section className="min-h-screen bg-gray-50">
      <div className="max-w-screen-xl mx-auto px-6 py-10 font-sans">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-gray-900">Shipping Address</h1>
          <p className="text-sm text-gray-600">Enter your delivery information and review your order.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
              <AddressCard setFormData={setFormData} userInfo={userInfo} addressInfo={addressInfo} />
            </div>
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
              <BuyerDetailsForm formData={formData} setFormData={setFormData} />
              {formError && (
                <p className="text-red-600 mt-2 font-medium">{formError}</p>
              )}
            </div>
          </div>

          <aside className="lg:col-span-1">
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 sticky top-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-900">Order Summary</h2>
              <OrderSummaryTable orderItems={orderItems} shippingFee={shippingFee} />
              <button
                onClick={handleContinueToReview}
                className="mt-4 w-full bg-yellow-400 hover:bg-yellow-500 text-black px-6 py-3 rounded-md transition-colors duration-200 font-semibold"
              >
                Save and Continue
              </button>
            </div>
          </aside>
        </div>

        <div className="mt-12">
          <BankLogoSection />
        </div>
      </div>
    </section>
  );
};

export default Buy;
