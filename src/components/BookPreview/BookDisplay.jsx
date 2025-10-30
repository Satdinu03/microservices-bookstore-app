
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { useParams } from 'react-router-dom';
import getAllBooks from '../Book/getAllBooks';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCartShopping, faBagShopping, faTimes } from '@fortawesome/free-solid-svg-icons';
import ReviewModal from "./ReviewModal";
import reviewService from '../../services/reviewService';
import cartService from '../../services/cartService';
import bookService from '../../services/bookService';
import wishlistService from '../../services/wishlistService';
import { useAuth } from '../../context/AuthContext';
import { API_CONFIG } from '../../config/api';

const BookDisplay = () => {
  const { user } = useAuth();
  const location = useLocation();
  const { id } = useParams();
  const { selectedBook, allBooks: stateAllBooks } = location.state || {};
  
  const normalizeBook = (book) => {
    if (!book) return undefined;
    return {
      book_name: book.name ?? book.book_name ?? book.title ?? '',
      author: book.author ?? '',
      image: book.image ?? book.cover ?? '',
      description: book.description ?? '',
      price: book.price ?? 0,
      stockQuantity: Number(book.stock_id || book.stockQuantity || 0),
      id: book.id,
      title: book.name ?? book.title ?? book.book_name ?? '',
      genre: book.genre || '',
      discount: book.discount || 0,
      originalPrice: book.originalPrice || 0,
    };
  };
  
  const [currentBook, setCurrentBook] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actualStock, setActualStock] = useState(0);
  
  useEffect(() => {
    const fetchBookData = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const bookId = Number(id);
        
        // Fetch the specific book
        const bookData = await bookService.getBookById(bookId);
        const normalizedBook = normalizeBook(bookData);
        setCurrentBook(normalizedBook);
        
        // Fetch actual inventory quantity
        try {
          const inventoryResponse = await fetch(`${API_CONFIG.INVENTORY_BASE_URL}/check/${bookId}`);
          if (inventoryResponse.ok) {
            const inventoryData = await inventoryResponse.json();
            setActualStock(inventoryData.quantity || 0);
          } else {
            setActualStock(0);
          }
        } catch (err) {
          console.error('Failed to fetch inventory:', err);
          setActualStock(0);
        }
        
        // Fetch suggestions (latest books excluding current)
        const latestBooks = await bookService.getLatestBooks(20);
        const filteredSuggestions = latestBooks
          .filter(book => book.id !== bookId)
          .slice(0, 12)
          .map(normalizeBook);
        setSuggestions(filteredSuggestions);
        
      } catch (err) {
        console.error('Failed to fetch book data:', err);
        setError('Failed to load book details');
        
        // Fallback to static data
        const idNumber = Number(id);
        const all = getAllBooks();
        const fallbackBook = all.find((b) => b.id === idNumber) || 
          (Number.isInteger(idNumber) && idNumber >= 0 && idNumber < all.length ? all[idNumber] : null);
        
        if (fallbackBook) {
          setCurrentBook(normalizeBook(fallbackBook));
          setSuggestions(all.map(normalizeBook).filter((b) => b && b.id !== idNumber && Number(b.stockQuantity) > 0));
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchBookData();
  }, [id]);
   
  const [quantity, setQuantity] = useState(1);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [inWishlist, setInWishlist] = useState(false);
  const [inCart, setInCart] = useState(false);
  const navigate = useNavigate();

  const { book_name, author, image, description, price } = currentBook || {};

  const isOutOfStock = !currentBook || actualStock <= 0;
  const maxQty = Math.max(0, actualStock);

  const toggleDescription = () => {
    setShowFullDescription(!showFullDescription);
  };

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    
    if (!user?.id) {
      navigate('/landing');
      return;
    }
    
    const safeQty = Math.min(quantity, maxQty || 0);
    if (safeQty <= 0) return;
    
    try {
      await cartService.addToCart(user.id, currentBook.id, safeQty);
      navigate('/cart');
    } catch (error) {
      console.error('Failed to add to cart:', error);
      // Fallback to localStorage if service is unavailable
      const cartItem = {
        id: currentBook.id,
        title: book_name,
        book_name,
        author,
        price,
        quantity: safeQty,
        total: price * safeQty,
        image,
      };

      const existingCart = JSON.parse(localStorage.getItem('cart')) || [];
      const existingIndex = existingCart.findIndex(
        (item) => item.book_name === cartItem.book_name && item.author === cartItem.author
      );

      if (existingIndex !== -1) {
        existingCart[existingIndex].quantity += cartItem.quantity;
        existingCart[existingIndex].total = existingCart[existingIndex].price * existingCart[existingIndex].quantity;
        if (!existingCart[existingIndex].image) existingCart[existingIndex].image = image;
        if (!existingCart[existingIndex].id) existingCart[existingIndex].id = currentBook.id;
        if (!existingCart[existingIndex].title) existingCart[existingIndex].title = book_name;
      } else {
        existingCart.push(cartItem);
      }

      localStorage.setItem('cart', JSON.stringify(existingCart));
      navigate('/cart');
    }
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    
    if (!user?.id) {
      navigate('/landing');
      return;
    }
    if (!currentBook) return;
    const safeQty = Math.min(quantity, maxQty || 0);
    if (safeQty <= 0) return;
    const orderItems = [
      {
        id: currentBook.id,
        productName: book_name,
        author: author,
        price: price,
        quantity: safeQty,
        image: image,
      },
    ];
    const totalBookPrice = price * safeQty;
    const shippingFee = totalBookPrice >= 1500 ? 0 : 50;
    const totalPrice = totalBookPrice + shippingFee;
    navigate('/buy', {
      state: {
        orderItems,
        totalBookPrice,
        shippingFee,
        totalPrice,
      },
    });
  };

  const handleAddToWishlist = async () => {
    if (!user?.id) {
      navigate('/landing');
      return;
    }
    if (!currentBook) return;
    
    try {
      if (inWishlist) {
        await wishlistService.removeFromWishlist(user.id, currentBook.id);
        setInWishlist(false);
      } else {
        await wishlistService.addToWishlist(user.id, currentBook.id);
        setInWishlist(true);
        navigate('/wishlist');
      }
    } catch (error) {
      console.error('Failed to update wishlist:', error);
      alert('Wishlist service is currently unavailable. Please try again later.');
    }
  };

  useEffect(() => {
    // Clamp quantity if stock lowered
    if (!currentBook) return;
    const s = Number(currentBook.stockQuantity || 0);
    if (s <= 0) {
      setQuantity(0);
    } else if (quantity > s) {
      setQuantity(s);
    } else if (quantity < 1) {
      setQuantity(1);
    }
  }, [currentBook]);

  useEffect(() => {
    // Check if book is in wishlist
    const checkWishlistStatus = async () => {
      if (!user?.id || !currentBook?.id) {
        setInWishlist(false);
        return;
      }
      
      try {
        const isInList = await wishlistService.isInWishlist(user.id, currentBook.id);
        setInWishlist(isInList);
      } catch (error) {
        console.error('Failed to check wishlist status:', error);
        setInWishlist(false);
      }
    };
    
    // Check if book is in cart
    const checkCartStatus = async () => {
      if (!user?.id || !currentBook?.id) {
        setInCart(false);
        return;
      }
      
      try {
        const cartItems = await cartService.getCartItems(user.id);
        const isInCartList = cartItems.some(item => item.bookId === currentBook.id);
        setInCart(isInCartList);
      } catch (error) {
        console.error('Failed to check cart status:', error);
        setInCart(false);
      }
    };
    
    checkWishlistStatus();
    checkCartStatus();
  }, [currentBook, user]);

  useEffect(() => {
    const fetchReviews = async () => {
      if (!currentBook || !currentBook.id) return;
      
      try {
        const bookReviews = await reviewService.getReviewsByBookId(currentBook.id);
        setReviews(bookReviews);
      } catch (error) {
        console.error('Error fetching reviews:', error);
        setReviews([]);
      }
    };

    fetchReviews();
  }, [currentBook, showModal]);

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "0";

  const refreshReviews = async () => {
    if (!currentBook || !currentBook.id) return;
    
    try {
      const bookReviews = await reviewService.getReviewsByBookId(currentBook.id);
      setReviews(bookReviews);
    } catch (error) {
      console.error('Error refreshing reviews:', error);
      setReviews([]);
    }
  };


  if (loading) {
    return (
      <div className="max-w-screen-xl mx-auto px-6 py-8">
        <div className="text-center py-20">
          <h2 className="text-2xl font-semibold text-gray-800">Loading book details...</h2>
        </div>
      </div>
    );
  }
  
  if (error && !currentBook) {
    return (
      <div className="max-w-screen-xl mx-auto px-6 py-8">
        <div className="text-center py-20">
          <h2 className="text-2xl font-semibold text-red-600">Error</h2>
          <p className="text-gray-600 mt-2">{error}</p>
          <button 
            onClick={() => navigate('/books')} 
            className="mt-4 px-4 py-2 bg-yellow-400 text-black rounded hover:bg-yellow-500"
          >
            Browse All Books
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div key={user?.id || 'anonymous'} className="max-w-screen-xl mx-auto px-6 py-8">
      <div className="flex bg-white p-6 gap-6 rounded-2xl shadow-sm border border-gray-200">
        <div className="bg-white p-2 rounded w-[300px] shrink-0 md:sticky md:top-6">
          <img
            src={image}
            alt={`${book_name} cover`}
            className="w-full h-auto rounded"
          />
        </div>

        <div className="flex flex-row gap-6 flex-1 overflow-hidden">
          <div
            className={`transition-all duration-500 ease-in-out min-w-0 ${
              showSuggestions ? 'w-1/2' : 'flex-1'
            } bg-white text-gray-900 p-4`}
          >
            <h1 className="text-3xl font-extrabold text-gray-900">{book_name}</h1>
            <p className="text-sm text-gray-600">by <span className="font-medium text-gray-800">{author}</span></p>

            <div className="mt-2">
              {isOutOfStock ? (
                <span className="inline-block px-2 py-1 rounded bg-red-100 text-red-700 text-xs font-semibold">Out of Stock</span>
              ) : actualStock <= 5 ? (
                <span className="inline-block px-2 py-1 rounded bg-yellow-100 text-yellow-700 text-xs font-semibold">In Stock: {actualStock}</span>
              ) : (
                <span className="inline-block px-2 py-1 rounded bg-green-100 text-green-700 text-xs font-semibold">In Stock</span>
              )}
            </div>

            <div className="mt-4 flex items-center gap-3">
              <label htmlFor="quantity" className="text-sm font-medium text-gray-700">
                Quantity:
              </label>
              <select
                name="quantity"
                id="quantity"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                disabled={isOutOfStock}
                className="border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:opacity-60"
              >
                {Array.from({ length: Math.min(5, maxQty) }, (_, i) => i + 1).map((qty) => (
                  <option key={qty} value={qty}>
                    {qty}
                  </option>
                ))}
              </select>
            </div>

            <h2 className="text-3xl font-semibold text-black mt-2">₹ {price * (quantity || 0)}</h2>

            <div className="flex flex-wrap gap-3 mt-3">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock || inCart}
                className={`bg-black text-white px-4 py-2 w-[170px] rounded flex items-center justify-center gap-2 hover:bg-gray-900 disabled:opacity-60 ${(isOutOfStock || inCart) ? 'cursor-not-allowed' : ''}`}
              >
                <FontAwesomeIcon icon={faCartShopping} className="w-5 h-5" />
                {inCart ? 'In Cart' : 'Add to Cart'}
              </button>

              <button onClick={handleBuyNow} disabled={isOutOfStock} className={`bg-yellow-400 text-black px-4 py-2 w-[170px] rounded flex items-center justify-center gap-2 hover:bg-yellow-500 disabled:opacity-60 ${isOutOfStock ? 'cursor-not-allowed' : ''}`}>
                <FontAwesomeIcon icon={faBagShopping} className="w-5 h-5" />
                Buy Now
              </button>

              <button
                onClick={handleAddToWishlist}
                disabled={inWishlist}
                className={`px-4 py-2 w-[170px] rounded border border-yellow-400 text-yellow-600 bg-white flex items-center justify-center gap-2 transition-colors duration-200 ${inWishlist ? 'opacity-60 cursor-not-allowed' : 'hover:bg-yellow-50'}`}
              >
                {inWishlist ? 'In Wishlist' : 'Add to Wishlist'}
              </button>
            </div>

            <div className="mt-4">
              <strong>Description:</strong>
              <p className="mt-1 text-justify text-gray-600">
                {showFullDescription ? description : `${description.slice(0, 250)}... `}
                <span
                  onClick={toggleDescription}
                  className="text-yellow-600 hover:underline cursor-pointer"
                >
                  {showFullDescription ? 'Show Less' : 'Read More'}
                </span>
              </p>

              <button
                onClick={() => setShowSuggestions(!showSuggestions)}
                className="bg-yellow-400 text-black px-4 py-2 rounded mt-2 hover:bg-yellow-500"
              >
                {showSuggestions ? 'Hide Suggestions' : 'Suggest other books'}
              </button>
            </div>
          </div>

          <div
            className={`transition-all duration-500 ease-in-out overflow-hidden ${
              showSuggestions ? 'max-w-[50%] opacity-100 translate-x-0' : 'max-w-0 opacity-0 translate-x-full'
            }`}
          >
            <div className="bg-white h-full p-4 flex flex-col border border-gray-200 rounded-lg shadow-sm">
              <div className="flex justify-end mb-2">
                <button
                  onClick={() => setShowSuggestions(false)}
                  className="text-gray-600 hover:text-red-500"
                  title="Close"
                >
                  <FontAwesomeIcon icon={faTimes} className="w-5 h-5" />
                </button>
              </div>

              <h2 className="text-lg font-bold mb-2">Suggested Books</h2>
              <div className="grid grid-cols-3 gap-2 overflow-y-auto max-h-[350px] pr-2">
                {suggestions.map((book, index) => (
                  <div
                    key={index}
                    onClick={() => {
                      setCurrentBook(book);
                      setShowSuggestions(false);
                      setShowFullDescription(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="bg-white text-gray-900 p-3 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-200 w-[140px] cursor-pointer"
                  >
                    <img
                      src={book.image}
                      alt={`${book.book_name} cover`}
                      className="rounded mb-2 h-[120px] w-full object-cover"
                    />
                    <h3 className="font-bold text-base truncate">{book.book_name}</h3>
                    <p className="text-xs text-gray-500">{book.author}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>


      {/* Dinesh part */}

      <div className="w-full md:w-3/5 my-10 font-sans text-gray-800">
        <h2 className="text-2xl font-semibold mb-4">Customer Reviews</h2>

        {reviews.length > 0 && (
          <div className="flex items-center text-lg gap-2 mb-2">
            <span className="text-3xl font-bold">{averageRating}</span>
            <span className="text-orange-500 text-xl">
              {"★".repeat(Math.floor(averageRating))}
            </span>
            <span className="text-sm text-gray-500">| {reviews.length} Reviews</span>
          </div>
        )}

        <button
          className={`px-4 py-2 rounded float-right transition-colors cursor-pointer ${
            user?.id 
              ? 'text-black hover:bg-yellow-200 bg-yellow-100' 
              : 'text-blue-600 hover:bg-blue-50 bg-blue-100 border border-blue-300'
          }`}
          onClick={() => {
            if (!user?.id) {
              navigate('/landing');
              return;
            }
            setShowModal(true);
          }}
          title={!user?.id ? 'Click to login and write a review' : 'Write a review for this book'}
        >
          {user?.id ? 'Write a review' : 'Login to review'}
        </button>

        

        <div className="mt-4">
          <h4 className="text-lg font-medium mb-1">Rating Snapshot</h4>
          <p className="text-sm text-gray-600 mb-3">Select a row below to filter reviews.</p>
          {[5, 4, 3, 2, 1].map((star) => {
            const count = reviews.filter((r) => r.rating === star).length;
            const percentage = reviews.length ? ((count / reviews.length) * 100).toFixed(0) : 0;
            return (
              <div key={star} className="flex items-center gap-2 mb-2">
                <span className="w-12">{star} ★</span>
                <div className="flex-1 h-2 bg-gray-200 rounded overflow-hidden">
                  <div className="h-full bg-green-600" style={{ width: `${percentage}%` }}></div>
                </div>
                <span className="w-6 text-right">{count}</span>
                
              </div>
              
            );
          })}
        </div>

        {showModal && (
          <ReviewModal
            onClose={() => setShowModal(false)}
            book={currentBook}
            onReviewPosted={refreshReviews}
          />
        )}


        <h3 className="text-xl text-red-900 mt-10 mb-4">Top Reviews</h3>
        {reviews.length === 0 ? (
          <p className="text-gray-500">No reviews yet. Be the first to write one!</p>
        ) : (
          reviews.map((review, index) => (
            <div key={index} className="border p-4 rounded mb-4 shadow-sm">
              <h3 className="text-lg font-bold">{review.title}</h3>
              <p className="text-sm text-gray-600 mb-1">
                Review #{review.id}
              </p>
              <p className="text-yellow-500 text-lg">{"★".repeat(review.rating)}</p>
              <p className="mt-2 text-gray-700">{review.text}</p>
              {review.tags && review.tags.length > 0 && (
                <div className="mt-2">
                  <span className="text-sm text-gray-600">Tags: </span>
                  {review.tags.map((tag, tagIndex) => (
                    <span key={tagIndex} className="inline-block bg-gray-200 rounded-full px-2 py-1 text-xs text-gray-700 mr-2">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              {review.recommend !== null && (
                <p className="text-sm text-gray-600 mt-2">
                  Recommends: {review.recommend ? 'Yes' : 'No'}
                </p>
              )}
            </div>
          ))
        )}
    </div>
    </div>
  );
};

export default BookDisplay;
