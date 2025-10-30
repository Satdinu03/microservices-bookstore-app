import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaHeart } from 'react-icons/fa';
import { MdFavoriteBorder } from "react-icons/md";
import { useAuth } from '../../context/AuthContext';
import wishlistService from '../../services/wishlistService';
import cartService from '../../services/cartService';
 
const WishList = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
 
  useEffect(() => {
    const fetchWishlist = async () => {
      if (!user?.id) {
        setWishlist([]);
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        const items = await wishlistService.getWishlistBooksWithDetails(user.id);
        const formattedItems = items.map(item => ({
          id: item.bookId,
          title: item.title,
          author: item.author,
          price: item.price,
          image: item.image || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDE2MCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjE2MCIgaGVpZ2h0PSIyMDAiIGZpbGw9IiNGM0Y0RjYiLz48dGV4dCB4PSI4MCIgeT0iMTAwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM2QjcyODAiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkJvb2s8L3RleHQ+PC9zdmc+'
        }));
        setWishlist(formattedItems);
      } catch (error) {
        console.error('Failed to fetch wishlist:', error);
        setWishlist([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchWishlist();
  }, [user, location.key]);
 
  const handleRemove = async (indexToRemove) => {
    if (!user?.id) return;
    
    const itemToRemove = wishlist[indexToRemove];
    if (!itemToRemove) return;
    
    try {
      await wishlistService.removeFromWishlist(user.id, itemToRemove.id);
      setWishlist(prev => prev.filter((_, i) => i !== indexToRemove));
    } catch (error) {
      console.error('Failed to remove from wishlist:', error);
    }
  };
 
  const handleViewDetails = (book) => {
    const targetId = book.id ?? '';
    navigate(`/book/${targetId}`);
  };
 
  const handleAddAllToCart = async () => {
    if (wishlist.length === 0) return;
    
    if (!user?.id) {
      navigate('/landing');
      return;
    }
    
    try {
      // Add all items to cart via API
      for (const item of wishlist) {
        try {
          await cartService.addToCart(user.id, item.id, 1);
        } catch (error) {
          console.error(`Failed to add ${item.title} to cart:`, error);
        }
      }
      navigate('/cart');
    } catch (error) {
      console.error('Failed to add all to cart:', error);
      // Fallback to localStorage
      const existingCart = JSON.parse(localStorage.getItem('cart') || '[]');
      const next = [...existingCart];
      wishlist.forEach((item) => {
        const cartItem = {
          book_name: item.title,
          author: item.author,
          price: item.price,
          quantity: 1,
          total: item.price,
          image: item.image,
        };
        const idx = next.findIndex((c) => c.book_name === cartItem.book_name && c.author === cartItem.author);
        if (idx >= 0) {
          next[idx].quantity += 1;
          next[idx].total = next[idx].price * next[idx].quantity;
        } else {
          next.push(cartItem);
        }
      });
      localStorage.setItem('cart', JSON.stringify(next));
      navigate('/cart');
    }
  };
 
  const handleAddToCart = async (item) => {
    if (!user?.id) {
      navigate('/landing');
      return;
    }
    
    try {
      await cartService.addToCart(user.id, item.id, 1);
      navigate('/cart');
    } catch (error) {
      console.error('Failed to add to cart:', error);
      // Fallback to localStorage if service is unavailable
      const cartItem = {
        book_name: item.title,
        author: item.author,
        price: item.price,
        quantity: 1,
        total: item.price * 1,
        image: item.image,
      };
      const existingCart = JSON.parse(localStorage.getItem('cart') || '[]');
      const idx = existingCart.findIndex((c) => c.book_name === cartItem.book_name && c.author === cartItem.author);
      if (idx >= 0) {
        existingCart[idx].quantity += 1;
        existingCart[idx].total = existingCart[idx].price * existingCart[idx].quantity;
      } else {
        existingCart.push(cartItem);
      }
      localStorage.setItem('cart', JSON.stringify(existingCart));
      navigate('/cart');
    }
  };
 
  return (
    <section className="min-h-screen bg-gray-50">
      <div className="max-w-screen-lg mx-auto px-6 py-10 font-sans">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900 flex items-center justify-center gap-2">
            <FaHeart className="text-red-500" size={26} />
            My Wishlist
          </h2>
          <p className="text-gray-600 mt-2">Save books you love and add them to your cart anytime.</p>
        </div>
 
        {/* Wishlist Items */}
        {loading ? (
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-10 text-center">
            <p className="text-gray-600">Loading wishlist...</p>
          </div>
        ) : wishlist.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-10 text-center">
            <MdFavoriteBorder size={56} className="mx-auto mb-3 text-red-400" />
            <h3 className="text-2xl mb-2 font-semibold text-gray-800">Wishlist is empty.</h3>
            <p className="text-gray-600">Explore books and add your favorites!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {wishlist.map((item, index) => (
              <div key={`${item.title}|${item.author}`} className="flex items-start gap-4 bg-white border border-gray-200 p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                <img
                  className="w-20 h-28 rounded-md object-cover cursor-pointer hover:scale-105 transition-transform bg-gray-100"
                  src={item.image}
                  alt={item.title}
                  onClick={() => handleViewDetails(item)}
                  onError={(e) => { e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDE2MCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjE2MCIgaGVpZ2h0PSIyMDAiIGZpbGw9IiNGM0Y0RjYiLz48dGV4dCB4PSI4MCIgeT0iMTAwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM2QjcyODAiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkJvb2s8L3RleHQ+PC9zdmc+'; }}
                />
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-gray-900 mb-1">{item.title}</h4>
                  <p className="text-sm text-gray-600 mb-2"><span className="text-gray-500">by</span> <span className="text-gray-800 font-medium">{item.author}</span></p>
                  <p className="text-red-600 font-bold">₹{item.price}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => handleRemove(index)}
                    className="px-4 py-2 border border-red-300 text-red-700 rounded hover:bg-red-50 transition"
                  >
                    Remove
                  </button>
                  <button
                    onClick={() => handleAddToCart(item)}
                    className="px-4 py-2 border border-yellow-400 text-yellow-700 rounded hover:bg-yellow-50 transition"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
 
            {/* Call to Action Section */}
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to take the next step?</h3>
              <p className="text-gray-600 mb-4">Add all your favorite books to the cart or continue exploring!</p>
              <div className="flex justify-center gap-4">
                <button
                  onClick={handleAddAllToCart}
                  className="px-5 py-3 bg-yellow-400 hover:bg-yellow-500 text-black rounded font-semibold"
                >
                  🛒 Add All to Cart
                </button>
                <button
                  onClick={() => navigate('/')} 
                  className="px-5 py-3 border border-gray-300 text-gray-800 rounded hover:bg-gray-50"
                >
                  ➕ Add More Books
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
 
export default WishList;
 
 