import React, { useEffect, useMemo, useState } from 'react';
import bookService from '../../services/bookService';
import reviewService from '../../services/reviewService';

const ReviewManagement = () => {
  const [allReviews, setAllReviews] = useState([]);
  const [books, setBooks] = useState([]);
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);
  const [bookReviews, setBookReviews] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [reviews, booksData] = await Promise.all([
          reviewService.getAllReviews(),
          bookService.getAllBooks()
        ]);
        setAllReviews(reviews);
        setBooks(booksData);
      } catch (error) {
        console.error('Error fetching data:', error);
        setAllReviews([]);
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);
  const filteredBooks = useMemo(() => {
    const term = q.toLowerCase();
    return books.filter((b) => (b.name || '').toLowerCase().includes(term));
  }, [books, q]);

  const openBook = async (b) => {
    setSelected(b);
    setLoading(true);
    try {
      // Fetch reviews for the specific book
      const reviews = await reviewService.getReviewsByBookId(b.id);
      setBookReviews(reviews);
    } catch (error) {
      console.error('Error fetching book reviews:', error);
      setBookReviews([]);
    } finally {
      setLoading(false);
    }
  };
  
  const closeModal = () => {
    setSelected(null);
    setBookReviews([]);
  };

  const deleteReview = async (reviewId) => {
    if (!selected) return;
    
    try {
      await reviewService.adminDeleteReview(selected.id, reviewId);
      // Refresh the book reviews after deletion
      const updatedReviews = await reviewService.getReviewsByBookId(selected.id);
      setBookReviews(updatedReviews);
      
      // Also refresh the all reviews list
      const allUpdatedReviews = await reviewService.getAllReviews();
      setAllReviews(allUpdatedReviews);
      
      alert('Review deleted successfully');
    } catch (error) {
      console.error('Error deleting review:', error);
      alert('Failed to delete review');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Review Management</h1>

      <div className="bg-white border rounded p-3 mb-4 grid grid-cols-1 md:grid-cols-3 gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by book title" className="border rounded px-3 py-2" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {filteredBooks.map((b) => (
          <div key={b.id} className="border rounded p-3 bg-white flex gap-3 items-center">
            <img src={b.image || '/assets/books/default-book.jpg'} alt={b.name} className="w-16 h-20 object-cover rounded" />
            <div className="flex-1">
              <div className="font-semibold">{b.name}</div>
              <div className="text-sm text-gray-600">{b.author}</div>
            </div>
            <button onClick={() => openBook(b)} className="px-3 py-1 rounded bg-yellow-400 hover:bg-yellow-500 text-black">View</button>
          </div>
        ))}
      </div>      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl p-6 max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Reviews for {selected.name}</h2>
              <button onClick={closeModal} className="text-gray-500 hover:text-black text-xl">✕</button>
            </div>
            
            <div className="flex gap-4 mb-4 p-3 bg-gray-50 rounded">
              <img src={selected.image || '/assets/books/default-book.jpg'} alt={selected.name} className="w-16 h-20 object-cover rounded" />
              <div>
                <h3 className="font-semibold">{selected.name}</h3>
                <p className="text-sm text-gray-600">by {selected.author}</p>
                <p className="text-sm text-gray-500">Book ID: {selected.id}</p>
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center items-center h-32">
                <div className="text-gray-600">Loading reviews...</div>
              </div>
            ) : bookReviews.length === 0 ? (
              <p className="text-gray-600 text-center py-8">No reviews found for this book.</p>
            ) : (
              <div className="space-y-3 max-h-[50vh] overflow-auto pr-2">
                {bookReviews.map((review) => (
                  <div key={review.id} className="border rounded p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-semibold text-lg">{review.title}</div>
                      <button 
                        onClick={() => deleteReview(review.id)} 
                        className="px-3 py-1 rounded bg-red-500 text-white hover:bg-red-600 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                    
                    <div className="flex items-center gap-4 mb-2">
                      <div className="text-yellow-500 text-lg">{"★".repeat(review.rating || 0)}</div>
                      <div className="text-sm text-gray-600">Review ID: {review.id}</div>
                      <div className="text-sm text-gray-600">User ID: {review.userId}</div>
                    </div>
                    
                    <p className="mt-2 text-gray-800">{review.text}</p>
                    
                    {review.tags && review.tags.length > 0 && (
                      <div className="mt-2">
                        <span className="text-sm text-gray-600">Tags: </span>
                        {review.tags.map((tag, tagIndex) => (
                          <span key={tagIndex} className="inline-block bg-blue-100 text-blue-800 rounded-full px-2 py-1 text-xs mr-2">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    
                    {review.recommend !== null && (
                      <div className="mt-2">
                        <span className="text-sm text-gray-600">Recommends: </span>
                        <span className={`px-2 py-1 rounded text-xs ${review.recommend ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {review.recommend ? 'Yes' : 'No'}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            
            <div className="mt-4 pt-4 border-t">
              <p className="text-sm text-gray-500">
                Total Reviews: {bookReviews.length} | 
                Average Rating: {bookReviews.length > 0 ? (bookReviews.reduce((sum, r) => sum + r.rating, 0) / bookReviews.length).toFixed(1) : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewManagement; 