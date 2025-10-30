import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import bookService from "../../services/bookService";

export default function FeaturedBooksSection() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  useEffect(() => {
    const fetchLatestBooks = async () => {
      try {
        setLoading(true);
        const latestBooks = await bookService.getLatestBooks(6);
        setBooks(latestBooks);
      } catch (err) {
        console.error('Failed to fetch latest books:', err);
        setError('Failed to load books');
      } finally {
        setLoading(false);
      }
    };
    
    fetchLatestBooks();
  }, []);
  
  if (loading) {
    return (
      <section className="max-w-screen-xl mx-auto px-6 py-10">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Fiction Addiction</h2>
        <div className="text-center py-8">
          <p className="text-gray-600">Loading latest books...</p>
        </div>
      </section>
    );
  }
  
  if (error) {
    return (
      <section className="max-w-screen-xl mx-auto px-6 py-10">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Fiction Addiction</h2>
        <div className="text-center py-8">
          <p className="text-red-600">{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-screen-xl mx-auto px-6 py-10">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Addiction</h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
        {books.map((book) => (
          <div
            key={book.id}
            className="bg-white border border-gray-200 rounded-lg p-3 shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer"
            onClick={() => navigate(`/book/${book.id}`)}
          >
            <div className="relative">
              <img
                src={book.image || 'https://via.placeholder.com/160x200?text=Book'}
                alt={book.name}
                className="w-full h-40 object-cover rounded-md"
                onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/160x200?text=Book'; }}
              />
              <span className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-1 rounded">
                New
              </span>
            </div>

            <h3 className="text-sm font-semibold mt-3 text-gray-800 line-clamp-2">
              {book.name}
            </h3>
            <p className="text-xs text-gray-500 mb-1">by {book.author}</p>

            <div className="text-sm mb-1">
              <span className="text-red-600 font-bold">₹{book.price}</span>
            </div>

            <p className="text-xs text-gray-400 italic">Latest Addition</p>
          </div>
        ))}
      </div>


      <div className="text-center mt-8">
        <button
          onClick={() => navigate("/books")}
          className="px-6 py-2 bg-yellow-400 hover:bg-yellow-500 text-black font-semibold rounded"
        >
          View All
        </button>
      </div>
    </section>
  );
}
