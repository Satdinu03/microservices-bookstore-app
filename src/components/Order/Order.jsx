import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from '../../context/AuthContext';
import OrderReviewTable from "./OrderReviewTable";
import OrderSummaryTable from "./OrderSummaryTable";
import BankLogoSection from "./BankLogoSection";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle } from '@fortawesome/free-solid-svg-icons';
import orderService from '../../services/orderService';
import cartService from '../../services/cartService';


const Order = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const {
    orderItems = [],
    totalPrice = 0,
    totalBookPrice = 0,
    shippingFee = 0,
    buyerDetails = {},
  } = location.state || {};

  const [showPopup, setShowPopup] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [loading, setLoading] = useState(false);

  const [currentBuyerDetails, setCurrentBuyerDetails] = useState(buyerDetails);

  useEffect(() => {
    // Use buyer details from the previous page (Buy component)
    if (buyerDetails) {
      setCurrentBuyerDetails(buyerDetails);
    }
  }, [buyerDetails]);



  const handleBuyNow = async () => {
    if (!paymentMethod) {
      alert("Please select a payment method before placing the order.");
      return;
    }

    if (!user?.id) {
      navigate('/landing');
      return;
    }

    setLoading(true);

    try {
      // Prepare order data for API (OrderPreviewDTO format)
      const orderData = {
        userId: parseInt(user.id),
        items: orderItems.map(item => ({
          bookId: item.id.toString(),
          name: item.name || item.title,
          imageUrl: item.imageUrl || item.image,
          author: item.author,
          quantity: item.quantity || 1,
          pricePerBook: item.price,
          totalPrice: (item.price * (item.quantity || 1))
        })),
        summary: {
          totalBookPrice: totalBookPrice,
          shippingFee: shippingFee,
          totalAmount: totalPrice
        },
        shippingDetails: {
          fullName: currentBuyerDetails.customerName,
          phoneNumber: currentBuyerDetails.customerMobileNo,
          email: currentBuyerDetails.customerEmail,
          address: currentBuyerDetails.customerAddress,
          city: currentBuyerDetails.selectedCity,
          state: currentBuyerDetails.selectedState,
          postalCode: currentBuyerDetails.customerZipCode,
          country: currentBuyerDetails.customerCountry
        },
        paymentMethod: paymentMethod,
        source: "BUY_NOW"
      };

      console.log('Order items received:', orderItems);
      console.log('Placing order with data:', orderData);
      
      try {
        // Try API first
        const response = await orderService.placeOrderFromPreview(orderData);
        console.log('Order placed successfully via API:', response);
        
        // Clear cart after successful order
        try {
          await cartService.clearCart(user.id);
          console.log('Cart cleared successfully');
        } catch (cartError) {
          console.warn('Failed to clear cart:', cartError);
        }
        
        setShowPopup(true);
        setTimeout(() => {
          setShowPopup(false);
          navigate('/account/orders');
        }, 1200);
      } catch (apiError) {
        console.warn('API failed, falling back to localStorage:', apiError);
        
        // Fallback to localStorage
        const newOrder = {
          id: `ORD-${Date.now()}`,
          items: orderItems,
          totals: { totalPrice, totalBookPrice, shippingFee },
          buyer: currentBuyerDetails,
          paymentMethod,
          placedAt: new Date().toISOString(),
        };
        
        const raw = localStorage.getItem('orders');
        const existing = raw ? JSON.parse(raw) : [];
        const next = Array.isArray(existing) ? [...existing, newOrder] : [newOrder];
        localStorage.setItem('orders', JSON.stringify(next));
        
        console.log('Order saved to localStorage:', newOrder);
        
        // Clear cart after successful order (fallback case)
        try {
          await cartService.clearCart(user.id);
          console.log('Cart cleared successfully (fallback)');
        } catch (cartError) {
          console.warn('Failed to clear cart (fallback):', cartError);
        }
        
        setShowPopup(true);
        setTimeout(() => {
          setShowPopup(false);
          navigate('/account/orders');
        }, 1200);
      }
    } catch (error) {
      console.error('Order placement completely failed:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen bg-gray-50">
      <div className="max-w-screen-xl mx-auto px-6 py-10 font-sans">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-extrabold text-gray-900">Order Review</h1>
          <p className="text-sm text-gray-600">Review your order details before proceeding to payment.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
              <OrderReviewTable
                orderItems={orderItems}
                totalPrice={totalPrice}
                totalBookPrice={totalBookPrice}
                shippingFee={shippingFee}
              />
            </div>



            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h2 className="text-xl font-semibold mb-4 border-b pb-2">Shipping Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-gray-700">
                <div>
                  <p><strong>Name:</strong> {currentBuyerDetails?.customerName || 'N/A'}</p>
                </div>
                <div>
                  <p><strong>Email:</strong> {currentBuyerDetails?.customerEmail || 'N/A'}</p>
                </div>
                <div>
                  <p><strong>Mobile:</strong> {currentBuyerDetails?.customerMobileNo || 'N/A'}</p>
                </div>
                <div>
                  <p><strong>City:</strong> {currentBuyerDetails?.selectedCity || 'N/A'}</p>
                </div>
                <div>
                  <p><strong>State:</strong> {currentBuyerDetails?.selectedState || 'N/A'}</p>
                </div>
                <div>
                  <p><strong>Zip Code:</strong> {currentBuyerDetails?.customerZipCode || 'N/A'}</p>
                </div>
                <div className="md:col-span-2">
                  <p><strong>Address:</strong> {[currentBuyerDetails?.customerAddress, currentBuyerDetails?.customerLandmark].filter(Boolean).join(', ') || 'N/A'}</p>
                </div>
                <div>
                  <p><strong>Country:</strong> {currentBuyerDetails?.customerCountry || 'N/A'}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h2 className="text-xl font-semibold mb-3">Select Payment Method</h2>
              <div className="flex flex-wrap gap-6 text-gray-800">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="CARD"
                    checked={paymentMethod === "CARD"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  Card
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="UPI"
                    checked={paymentMethod === "UPI"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  UPI
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  Cash on Delivery
                </label>
              </div>
            </div>

            {paymentMethod && (
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-xl font-semibold mb-2">Selected Payment Method</h2>
                <p className="text-lg text-gray-800">
                  {paymentMethod === "COD" ? "Cash on Delivery" : paymentMethod}
                </p>
              </div>
            )}
          </div>

          <aside className="lg:col-span-1">
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 sticky top-6">
              <OrderSummaryTable orderItems={orderItems || []} />
              <button
                onClick={handleBuyNow}
                disabled={loading}
                className={`mt-4 w-full px-6 py-3 rounded-md transition font-semibold ${
                  loading 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-yellow-400 hover:bg-yellow-500'
                } text-black`}
              >
                {loading ? 'Placing Order...' : 'Pay & Place Order'}
              </button>
            </div>
          </aside>
        </div>

        <div className="mt-12">
          <BankLogoSection />
        </div>
      </div>

      {showPopup && (
        <div className="fixed w-[400px] h-[300px] top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white border border-green-500 shadow-lg px-10 py-6 rounded-lg z-50 flex flex-col items-center justify-center">
          <FontAwesomeIcon
            icon={faCheckCircle}
            className="text-black text-6xl mb-4 bounce-icon"
          />
          <p className="text-green-700 font-semibold text-xl text-center">🎉 Order placed successfully!</p>
        </div>
      )}
    </section>
  );
};

export default Order;