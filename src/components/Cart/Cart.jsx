import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from '../../context/AuthContext';
import cartService from '../../services/cartService';


const Cart = () => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const loadCartItems = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        const items = await cartService.getCartItems(user.id);
        setCartItems(items || []);
        setError('');
      } catch (err) {
        // Only log actual errors, not empty cart scenarios
        if (!err.message.includes('404') && !err.message.includes('Not Found')) {
          console.error('Failed to load cart:', err);
        }
        
        if (err.message.includes('Failed to fetch') || err.message.includes('ERR_CONNECTION_REFUSED')) {
          setError('Cart service is currently unavailable. Please try again later.');
        } else {
          // For 404 or other cases, just show empty cart
          setError('');
        }
        setCartItems([]);
      } finally {
        setLoading(false);
      }
    };
    
    loadCartItems();
  }, [user?.id]);

  const updateQuantity = async (item, change) => {
    if (!user?.id) return;
    
    const newQuantity = Math.max(1, item.quantity + change);
    if (newQuantity === item.quantity) return;
    
    // Check inventory before increasing quantity
    if (change > 0) {
      try {
        const inventoryResponse = await fetch(`http://localhost:9092/inventory/check/${item.bookId}`);
        if (inventoryResponse.ok) {
          const inventoryData = await inventoryResponse.json();
          const availableStock = inventoryData.quantity || 0;
          
          if (newQuantity > availableStock) {
            setModalMessage(`Only ${availableStock} items available in stock`);
            setShowModal(true);
            return;
          }
        }
      } catch (err) {
        console.error('Failed to check inventory:', err);
        setModalMessage('Unable to verify stock availability');
        setShowModal(true);
        return;
      }
    }
    
    try {
      await cartService.updateQuantity(user.id, item.bookId, newQuantity);
      setCartItems(prev => prev.map(cartItem => 
        cartItem.bookId === item.bookId 
          ? { ...cartItem, quantity: newQuantity, bookTotalPrice: cartItem.discountedPrice * newQuantity }
          : cartItem
      ));
      setError(''); // Clear any previous errors
    } catch (err) {
      console.error('Failed to update quantity:', err);
      setError('Failed to update quantity');
    }
  };

  const handleRemove = async (item) => {
    if (!user?.id) return;
    
    try {
      await cartService.removeFromCart(user.id, item.bookId);
      setCartItems(prev => prev.filter(cartItem => cartItem.bookId !== item.bookId));
    } catch (err) {
      console.error('Failed to remove item:', err);
      setError('Failed to remove item from cart');
    }
  };
  const handleAddToWishlist = async (item) => {
    // First remove from cart
    await handleRemove(item);
    
    // Add to wishlist (localStorage for now)
    const wishlistItem = {
      id: item.bookId,
      title: item.bookName,
      author: item.author,
      price: item.bookPrice,
      image: item.image,
    };
    const existing = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const exists = existing.some((b) => b.title === wishlistItem.title && b.author === wishlistItem.author);
    if (!exists) {
      existing.push(wishlistItem);
      localStorage.setItem('wishlist', JSON.stringify(existing));
    }
    navigate('/wishlist');
  };
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const grossTotal = cartItems.reduce((sum, item) => sum + item.bookTotalPrice, 0);
  const deliveryCharge = grossTotal >= 1500 ? 0 : 50;
  const amountToPay = grossTotal + deliveryCharge;

  
  const handleBuyNow = () => {
    const orderItems = cartItems.map((item) => ({
      id: item.bookId,
      productName: item.bookName,
      author: item.author,
      price: item.discountedPrice,
      quantity: item.quantity,
      image: item.image,
    }));

    navigate("/buy", {
      state: {
        orderItems,
        totalBookPrice: grossTotal,
        shippingFee: deliveryCharge,
        totalPrice: amountToPay,
        fromCart: true,
      },
    });
  };

  return (
    <section className="min-h-screen bg-gray-50">
      <div className="max-w-screen-xl mx-auto px-6 py-10 font-sans">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900">My Cart</h2>
            <p className="text-sm text-gray-600">Review your selected books and proceed to checkout.</p>
          </div>
          {cartItems.length > 0 && (
            <div className="text-right">
              <span className="inline-block px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 text-sm font-semibold">
                {totalItems} item{totalItems !== 1 ? 's' : ''}
              </span>
            </div>
          )}
        </div>

        {loading ? (
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-10 text-center">
            <h3 className="text-2xl mb-2 font-semibold text-gray-800">Loading cart...</h3>
          </div>
        ) : error ? (
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-10 text-center">
            <h3 className="text-2xl mb-2 font-semibold text-red-600">Error</h3>
            <p className="text-gray-600">{error}</p>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-10 text-center">
            <h3 className="text-2xl mb-2 font-semibold text-gray-800">🛒 Cart is empty</h3>
            <p className="text-gray-600">Browse books and add your favorites to the cart.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div key={item.cartId} className="flex items-start gap-4 bg-white border border-gray-200 p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                  <img
                    className="w-24 h-32 rounded-md object-cover cursor-pointer hover:scale-105 transition-transform bg-gray-100"
                    src={item.image || ''}
                    alt={item.bookName}
                    onClick={() => navigate(`/book/${item.bookId}`)}
                    onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/96x128?text=Book'; }}
                  />
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-gray-900 mb-1">{item.bookName}</h4>
                    <p className="text-sm text-gray-600 mb-2">
                      <span className="text-gray-500">by</span> <span className="text-gray-800 font-medium">{item.author}</span>
                    </p>
                    <p className="text-red-600 font-bold text-base mb-3">₹{item.discountedPrice}</p>
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item, -1)}
                          disabled={item.quantity === 1}
                          className="px-3 py-1 rounded border border-gray-300 text-gray-700 disabled:opacity-50"
                        >
                          −
                        </button>
                        <span className="font-semibold">Qty: {item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item, 1)}
                          className="px-3 py-1 rounded border border-gray-300 text-gray-700"
                        >
                          +
                        </button>
                      </div>
                      <p className="text-sm text-gray-700 font-medium">Line total: ₹{item.bookTotalPrice}</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => handleRemove(item)}
                      className="px-4 py-2 border border-red-300 text-red-700 rounded hover:bg-red-50 transition"
                    >
                      Remove
                    </button>
                    <button onClick={() => handleAddToWishlist(item)} className="px-4 py-2 border border-yellow-400 text-yellow-700 rounded hover:bg-yellow-50 transition">
                      Move to Wishlist
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-1">
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 sticky top-6">
                <h3 className="text-xl font-semibold mb-3 text-gray-900">Order Summary</h3>
                <div className="space-y-2 text-sm text-gray-700">
                  <div className="flex justify-between"><span>Total Items</span><span>{totalItems}</span></div>
                  <div className="flex justify-between"><span>Gross Amount</span><span>₹{grossTotal}</span></div>
                  <div className="flex justify-between"><span>Delivery</span><span>{deliveryCharge === 0 ? 'Free' : `₹${deliveryCharge}`}</span></div>
                  <hr className="my-2" />
                  <div className="flex justify-between font-bold text-gray-900"><span>Amount to Pay</span><span>₹{amountToPay}</span></div>
                </div>
                <button
                  onClick={handleBuyNow}
                  className="mt-4 w-full px-4 py-3 bg-yellow-400 hover:bg-yellow-500 text-black font-semibold rounded transition"
                >
                  Proceed to Buy
                </button>
              </div>
            </aside>
          </div>
        )}
        
        {/* Stock Error Modal */}
        {showModal && (
          <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-sm mx-4">
              <h3 className="text-lg font-semibold text-red-600 mb-2">Stock Limit Exceeded</h3>
              <p className="text-gray-700 mb-4">{modalMessage}</p>
              <button
                onClick={() => setShowModal(false)}
                className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
              >
                OK
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Cart;
