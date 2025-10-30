import { useState, useEffect } from 'react';

import Alchemist from "../../assets/books/Alchemist.jpeg"
import Attitude from "../../assets/books/Attitude.jpg"
import { FaEdit, FaEye, FaPlus, FaTrash } from 'react-icons/fa';
import BookModal from './BookModal';

export default function AdminBooks() {
  const [books, setBooks] = useState([]);
  const [modalType, setModalType] = useState(null); // 'add', 'edit', 'view'
  const [selectedBook, setSelectedBook] = useState(null);

  useEffect(() => {
    setBooks([
      {
        id: 1,
        name: 'Atomic Habits',
        author: 'James Clear',
        price: '499',
        genre: 'Self-help',
        description: 'A guide to building good habits and breaking bad ones.',
        image: Alchemist
      },
      {
        id: 2,
        name: 'The Alchemist',
        author: 'Paulo Coelho',
        price: '399',
        genre: 'Fiction',
        description: 'A mystical story about following your dreams.',
        image: Attitude
      }
    ]);
  }, []);

  const handleDelete = id => {
    setBooks(prev => prev.filter(b => b.id !== id));
  };

  const handleSave = book => {
    if (modalType === 'edit') {
      setBooks(prev => prev.map(b => b.id === book.id ? book : b));
    } else {
      setBooks(prev => [...prev, { ...book, id: Date.now() }]);
    }
    setModalType(null);
    setSelectedBook(null);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto relative">
      <h2 className="text-2xl font-bold mb-4">📚 Admin Book Manager</h2>

      {/* Add Button */}
      <button
        onClick={() => setModalType('add')}
        className="absolute top-6 right-6 bg-green-600 text-white px-3 py-2 rounded flex items-center gap-2"
      >
        <FaPlus /> Add Book
      </button>

      {/* Book List */}
      <div className="grid gap-4 mt-10">
        {books.map(book => (
          <div key={book.id} className="border p-4 rounded shadow-sm flex gap-4 items-start">
            {book.image && (
              <img src={book.image} alt={book.name} className="w-24 h-24 object-cover rounded" />
            )}
            <div className="flex-1">
              <h3 className="text-lg font-semibold">{book.name}</h3>
              <p><strong>Author:</strong> {book.author}</p>
              <p><strong>Price:</strong> ₹{book.price}</p>
              <p><strong>Genre:</strong> {book.genre}</p>
              <p className="text-sm text-gray-600">{book.description}</p>
            </div>
            <div className="flex flex-col gap-2">
              <button onClick={() => { setModalType('view'); setSelectedBook(book); }} className="text-blue-500">
                <FaEye />
              </button>
              <button onClick={() => { setModalType('edit'); setSelectedBook(book); }} className="text-yellow-500">
                <FaEdit />
              </button>
              <button onClick={() => handleDelete(book.id)} className="text-red-500">
                <FaTrash />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modalType && (
        <BookModal
          type={modalType}
          book={selectedBook}
          onClose={() => { setModalType(null); setSelectedBook(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
