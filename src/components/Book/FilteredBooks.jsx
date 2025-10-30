import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import bookService from '../../services/bookService';

const Card = ({ book }) => (
  <Link to={`/book/${book.id}`} key={book.id}>
    <div className="border p-4 rounded shadow-sm relative hover:shadow-md transition-shadow duration-200">
      <span className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-1 rounded">
        New
      </span>
      <img 
        src={book.image || 'https://via.placeholder.com/160x200?text=Book'} 
        alt={book.name || book.title} 
        className="w-full h-40 object-cover mb-2"
        onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/160x200?text=Book'; }}
      />
      <h3 className="font-semibold text-sm">{book.name || book.title}</h3>
      <p className="text-xs text-gray-600">{book.author}</p>
      <p className="text-sm font-bold text-red-600">₹{book.price}</p>
      <p className="text-xs text-gray-500">Available</p>
    </div>
  </Link>
);

const FilteredBooks = () => {
  const { filterType, filterValue } = useParams();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const value = decodeURIComponent(filterValue || '').toLowerCase();

  useEffect(() => {
    const fetchFilteredBooks = async () => {
      try {
        setLoading(true);
        const filters = {};
        
        if (filterType === 'author') {
          filters.author = decodeURIComponent(filterValue);
        } else if (filterType === 'genre') {
          filters.genre = decodeURIComponent(filterValue);
        }
        
        console.log('Fetching books with filters:', filters);
        const filteredBooks = await bookService.filterBooks(filters);
        console.log('Received books:', filteredBooks);
        setBooks(filteredBooks || []);
      } catch (error) {
        console.error('Failed to fetch filtered books:', error);
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchFilteredBooks();
  }, [filterType, filterValue]);

  console.log('Books state:', books);
  const filtered = Array.isArray(books) ? books : [];
  console.log('Filtered books:', filtered);

  const title = filterType === 'author' ? `Books by ${decodeURIComponent(filterValue)}` : `Books in ${decodeURIComponent(filterValue)} Genre`;

  if (loading) {
    return (
      <section className="max-w-screen-xl mx-auto px-6 py-10">
        <div className="text-center py-8">
          <div className="text-lg">Loading books...</div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-screen-xl mx-auto px-6 py-10">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">{title}</h2>
      <p className="text-sm text-gray-600 mb-4">{filtered.length} results found</p>
      {filtered.length === 0 ? (
        <p className="text-gray-600">No books found for this {filterType}.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {filtered.map((book) => (
            <Card key={book.id || book.bookId} book={book} />
          ))}
        </div>
      )}
    </section>
  );
};

export default FilteredBooks; 