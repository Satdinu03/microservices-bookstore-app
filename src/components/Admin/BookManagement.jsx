import React, { useEffect, useState, useMemo } from 'react';
import { FaEye, FaEdit, FaTrash } from 'react-icons/fa';
import bookService from '../../services/bookService';
import inventoryService from '../../services/inventoryService';

const BookManagement = () => {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState({ name: '', author: '', price: '', image: '', genre: '', stock_id: '', description: '' });
  const [editingId, setEditingId] = useState(null);
  const [filters, setFilters] = useState({ q: '', author: '', genre: '', min: '', max: '', stock: 'all' });
  const [showModal, setShowModal] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lowStockAlerts, setLowStockAlerts] = useState([]);
  const [bookInventoryMap, setBookInventoryMap] = useState(new Map());
  // Fetch all books and inventory data from APIs
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      try {
        // Fetch books first
        const booksData = await bookService.getAllBooks();
        console.log('📚 Fetched books:', booksData);
        setBooks(booksData);
        
        // Fetch inventory data separately (don't fail if this fails)
        try {
          console.log('🔄 Testing inventory service health...');
          await inventoryService.healthCheck();
          console.log('✅ Inventory service is healthy');
          
          console.log('🔄 Fetching inventory data...');
          const lowStockItems = await inventoryService.getLowStockItems();
          console.log('📊 Low stock items:', lowStockItems);
          setLowStockAlerts(lowStockItems);
          
          // Create inventory map for quick lookup
          const inventoryMap = new Map();
          console.log('🔍 Checking inventory for', booksData.length, 'books');
          
          for (const book of booksData) {
            try {
              console.log(`📦 Checking inventory for book ID: ${book.id}`);
              const inventory = await inventoryService.checkInventory(book.id.toString());
              console.log(`📈 Inventory for book ${book.id}:`, inventory);
              if (inventory) {
                inventoryMap.set(book.id.toString(), inventory);
              }
            } catch (error) {
              console.warn(`❌ No inventory found for book ID: ${book.id}`, error.message);
            }
          }
          
          console.log('🗺️ Final inventory map:', inventoryMap);
          setBookInventoryMap(inventoryMap);
        } catch (inventoryError) {
          console.error('❌ Failed to fetch inventory data:', inventoryError);
          setLowStockAlerts([]);
          setBookInventoryMap(new Map());
        }
        
      } catch (error) {
        console.error('Error fetching books:', error);
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Submit form (Add or Update book)
  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.author || !form.price) {
      alert('Please fill in required fields: name, author, and price');
      return;
    }

    try {
      setLoading(true);        const bookData = {
        name: form.name?.trim() || null,
        author: form.author?.trim() || null,
        price: form.price ? parseFloat(form.price) : null,
        genre: form.genre?.trim() || null,
        description: form.description?.trim() || null,
        image: form.image?.trim() || null,
        stock_id: form.stock_id ? parseInt(form.stock_id) : 0 // This will be treated as quantity by backend
      };

      console.log('📤 Sending book data:', bookData);

      let savedBook;

      if (editingId) {
        // Update existing book
        savedBook = await bookService.updateBook(editingId, bookData);
        
        // Update inventory quantity if stock_id changed
        if (form.stock_id) {
          try {
            await inventoryService.syncBookStock(editingId.toString(), Number(form.stock_id));
          } catch (error) {
            console.warn('Failed to sync inventory:', error);
          }
        }
        
        alert('Book updated successfully!');      } else {
        // Add new book (inventory is created automatically by the backend)
        savedBook = await bookService.addBook(bookData);
        
        alert('Book added successfully!');
      }

      // Refresh data
      const updatedBooks = await bookService.getAllBooks();
      setBooks(updatedBooks);
      
      // Refresh inventory map for all books
      const inventoryMap = new Map();
      for (const book of updatedBooks) {
        try {
          const inventory = await inventoryService.checkInventory(book.id.toString());
          if (inventory) {
            inventoryMap.set(book.id.toString(), inventory);
          }
        } catch (error) {
          console.warn(`No inventory found for book ID: ${book.id}`);
        }
      }
      setBookInventoryMap(inventoryMap);
      
      // Refresh low stock alerts
      const lowStockItems = await inventoryService.getLowStockItems();
      setLowStockAlerts(lowStockItems);
      
      // Reset form
      setForm({ name: '', author: '', price: '', image: '', genre: '', stock_id: '', description: '' });
      setEditingId(null);
      setShowModal(false);
    } catch (error) {
      console.error('Error saving book:', error);
      alert('Failed to save book. Please try again.');
    } finally {
      setLoading(false);
    }
  };  // Delete book
  const removeBook = async (id) => {
    if (!confirm('Are you sure you want to delete this book?')) return;
    
    try {
      setLoading(true);
      
      // Get book details to find inventory ID
      const book = books.find(b => b.id === id);
    
      
      // Delete associated inventory using inventory ID from book.stock_id
      if (book && book.stock_id) {
        try {
          await inventoryService.deleteByInventoryId(book.stock_id);
        } catch (error) {
          console.warn('Failed to delete inventory:', error);
        }
      }
      
      // Delete book
      await bookService.deleteBook(id);
      
      // Refresh data
      const updatedBooks = await bookService.getAllBooks();
      setBooks(updatedBooks);
      
      // Refresh low stock alerts
      const lowStockItems = await inventoryService.getLowStockItems();
      setLowStockAlerts(lowStockItems);
      
      alert('Book deleted successfully!');
    } catch (error) {
      console.error('Error deleting book:', error);
      alert('Failed to delete book. Please try again.');
    } finally {
      setLoading(false);
    }
  };  // Edit book - populate form with book data
  const editBook = async (book) => {
    console.log('🔍 Editing book:', book);
    console.log('📦 BookInventoryMap size:', bookInventoryMap.size);
    console.log('🔑 Looking for book ID:', book.id.toString());
    
    setEditingId(book.id);
    
    // Try to get inventory from map first, then fetch directly if not found
    let inventory = bookInventoryMap.get(book.id.toString());
    console.log('📊 Found inventory in map:', inventory);
    
    if (!inventory) {
      // If not in map, fetch directly from API
      try {
        console.log('🔄 Fetching inventory directly from API for book ID:', book.id);
        inventory = await inventoryService.checkInventory(book.id.toString());
        console.log('📊 Fetched inventory from API:', inventory);
        
        // Update the map for future use
        if (inventory) {
          setBookInventoryMap(prev => new Map(prev).set(book.id.toString(), inventory));
        }
      } catch (error) {
        console.error('❌ Failed to fetch inventory:', error);
        inventory = null;
      }
    }
    
    const actualQuantity = inventory ? inventory.quantity : 0;
    console.log('📈 Actual quantity to show in form:', actualQuantity);
    
    setForm({
      name: book.name || '',
      author: book.author || '',
      price: String(book.price || ''),
      image: book.image || '',
      genre: book.genre || '',
      stock_id: String(actualQuantity), // Use actual inventory quantity
      description: book.description || ''
    });
    setShowModal(true);
  };
  // View book details
  const viewBook = (book) => setViewing(book);

  // Dismiss individual alert
  const dismissAlert = (alertId) => {
    setLowStockAlerts(prev => prev.filter(alert => alert.inventoryId !== alertId));
  };

  // Clear all alerts
  const clearAlerts = () => {
    setLowStockAlerts([]);
  };
  // Get actual stock quantity for a book
  const getActualStock = (bookId) => {
    const inventory = bookInventoryMap.get(bookId.toString());
    return inventory ? inventory.quantity : 0;
  };
  const uniqueAuthors = useMemo(() => Array.from(new Set(books.map((b) => (b.author || '').trim()).filter(Boolean))), [books]);
  const uniqueGenres = useMemo(() => Array.from(new Set(books.map((b) => (b.genre || '').trim()).filter(Boolean))), [books]);  const filtered = useMemo(() => {
    const getActualStock = (bookId) => {
      const inventory = bookInventoryMap.get(bookId.toString());
      return inventory ? inventory.quantity : 0;
    };
    
    return books.filter((b) => {
      const q = filters.q.toLowerCase();
      const matchesQ = !q || (b.name || '').toLowerCase().includes(q);
      const matchesAuthor = !filters.author || (b.author || '') === filters.author;
      const matchesGenre = !filters.genre || (b.genre || '') === filters.genre;
      const price = Number(b.price || 0);
      const min = filters.min ? Number(filters.min) : -Infinity;
      const max = filters.max ? Number(filters.max) : Infinity;
      const matchesPrice = price >= min && price <= max;
      const actualStock = getActualStock(b.id);
      const matchesStock = filters.stock === 'all' || (filters.stock === 'in' ? actualStock > 0 : actualStock === 0);
      return matchesQ && matchesAuthor && matchesGenre && matchesPrice && matchesStock;
    });
  }, [books, filters, bookInventoryMap]);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Book Management</h1>
        <button 
          onClick={() => { 
            setEditingId(null); 
            setForm({ name: '', author: '', price: '', image: '', genre: '', stock_id: '', description: '' }); 
            setShowModal(true); 
          }} 
          className="bg-yellow-400 hover:bg-yellow-500 text-black px-4 py-2 rounded"
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Add Book'}
        </button>
      </div>
        {loading && (
        <div className="mb-4 bg-blue-50 border border-blue-300 rounded p-3">
          <div className="text-blue-900">Loading books and inventory...</div>
        </div>
      )}

      {lowStockAlerts.length > 0 && (
        <div className="mb-4 bg-yellow-50 border border-yellow-300 rounded p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="font-semibold text-yellow-900">Low Stock Alerts ({lowStockAlerts.length})</div>
            <button onClick={clearAlerts} className="text-xs px-2 py-1 border border-yellow-400 rounded hover:bg-yellow-100">Clear All</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {lowStockAlerts.map((alert) => {
              const book = books.find(b => 
                b.id.toString() === alert.bookId.toString() || 
                b.id === alert.bookId || 
                b.id === parseInt(alert.bookId)
              );
              console.log('Alert:', alert, 'Found book:', book);
              return (
                <div key={`${alert.inventoryId}-${alert.bookId}`} className="flex items-center gap-3 bg-white border border-yellow-200 rounded p-2">
                  <img 
                    src={book?.image || '/assets/books/default-book.jpg'} 
                    alt={book?.name || 'Unknown Book'} 
                    className="w-10 h-12 object-cover rounded" 
                  />
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-gray-800">{book?.name || `Book ID: ${alert.bookId}`}</div>
                    <div className="text-xs text-gray-600">{book?.author || 'Author not found'}</div>
                    <div className="text-xs text-yellow-800">Stock left: {alert.quantity}</div>
                    <div className="text-xs text-gray-500">Book ID: {alert.bookId}</div>
                  </div>
                  <button 
                    onClick={() => dismissAlert(alert.inventoryId)} 
                    className="text-xs px-2 py-1 border rounded hover:bg-gray-50">
                    Dismiss
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <div className="bg-white border rounded p-3 mb-4 grid grid-cols-1 md:grid-cols-6 gap-2">
        <input 
          value={filters.q} 
          onChange={(e) => setFilters({ ...filters, q: e.target.value })} 
          placeholder="Search by book name" 
          className="border rounded px-3 py-2" 
        />
        <select 
          value={filters.author} 
          onChange={(e) => setFilters({ ...filters, author: e.target.value })} 
          className="border rounded px-3 py-2"
        >
          <option value="">All Authors</option>
          {uniqueAuthors.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select 
          value={filters.genre} 
          onChange={(e) => setFilters({ ...filters, genre: e.target.value })} 
          className="border rounded px-3 py-2"
        >
          <option value="">All Categories</option>
          {uniqueGenres.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <input 
          value={filters.min} 
          onChange={(e) => setFilters({ ...filters, min: e.target.value })} 
          placeholder="Min price" 
          type="number" 
          className="border rounded px-3 py-2" 
        />
        <input 
          value={filters.max} 
          onChange={(e) => setFilters({ ...filters, max: e.target.value })} 
          placeholder="Max price" 
          type="number" 
          className="border rounded px-3 py-2" 
        />
        <select 
          value={filters.stock} 
          onChange={(e) => setFilters({ ...filters, stock: e.target.value })} 
          className="border rounded px-3 py-2"
        >
          <option value="all">All Stock</option>
          <option value="in">In Stock</option>
          <option value="out">Out of Stock</option>
        </select>
      </div>      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.length === 0 ? (
          <div className="col-span-full text-center py-8 text-gray-500">
            {loading ? 'Loading books...' : 'No books found.'}
          </div>
        ) : (
          filtered.map((book) => (
            <div key={book.id} className="flex items-center gap-4 border rounded p-3 bg-white">
              <img 
                src={book.image || '/placeholder-book.jpg'} 
                alt={book.name} 
                className="w-20 h-24 object-cover rounded" 
              />              <div className="flex-1">
                <div className="font-semibold">{book.name}</div>
                <div className="text-sm text-gray-600">{book.author} • {book.genre || '—'}</div>
                <div className="text-xs text-gray-500 mt-1">{book.description || '—'}</div>                <div className="text-sm text-gray-500 mt-1">
                  Stock: {getActualStock(book.id)} 
                  {book.stock_id && (
                    <span className="text-xs text-gray-400 ml-1">(Inventory ID: {book.stock_id})</span>
                  )}
                </div>
                <div className="font-bold">₹{book.price}</div>
              </div>
              <div className="flex gap-3 text-gray-600">
                <button 
                  title="View" 
                  onClick={() => viewBook(book)} 
                  className="hover:text-blue-600 p-2"
                  disabled={loading}
                >
                  <FaEye/>
                </button>
                <button 
                  title="Edit" 
                  onClick={() => editBook(book)} 
                  className="hover:text-green-600 p-2"
                  disabled={loading}
                >
                  <FaEdit/>
                </button>
                <button 
                  title="Delete" 
                  onClick={() => removeBook(book.id)} 
                  className="hover:text-red-600 p-2"
                  disabled={loading}
                >
                  <FaTrash/>
                </button>
              </div>
            </div>
          ))
        )}
      </div>      
      
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">{editingId ? 'Edit Book' : 'Add Book'}</h2>
              <button 
                onClick={() => setShowModal(false)} 
                className="text-gray-500 hover:text-black"
                disabled={loading}
              >
                ✕
              </button>
            </div>
            <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-6 gap-2">
              <input 
                value={form.name} 
                onChange={(e) => setForm({ ...form, name: e.target.value })} 
                placeholder="Book Name*" 
                className="border rounded px-3 py-2 md:col-span-2" 
                required
              />
              <input 
                value={form.author} 
                onChange={(e) => setForm({ ...form, author: e.target.value })} 
                placeholder="Author*" 
                className="border rounded px-3 py-2 md:col-span-2" 
                required
              />
              <input 
                value={form.genre} 
                onChange={(e) => setForm({ ...form, genre: e.target.value })} 
                placeholder="Genre/Category" 
                className="border rounded px-3 py-2 md:col-span-2" 
              />
              <input 
                value={form.price} 
                onChange={(e) => setForm({ ...form, price: e.target.value })} 
                placeholder="Price*" 
                type="number" 
                step="0.01"
                className="border rounded px-3 py-2" 
                required
              />              <input 
                value={form.stock_id} 
                onChange={(e) => setForm({ ...form, stock_id: e.target.value })} 
                placeholder="Stock Quantity" 
                type="number"
                min="0"
                className="border rounded px-3 py-2" 
              />
              <input 
                value={form.image} 
                onChange={(e) => setForm({ ...form, image: e.target.value })} 
                placeholder="Image URL (optional)" 
                className="border rounded px-3 py-2 md:col-span-3" 
              />
              <textarea 
                value={form.description} 
                onChange={(e) => setForm({ ...form, description: e.target.value })} 
                placeholder="Description" 
                className="border rounded px-3 py-2 md:col-span-6 min-h-[80px]" 
              />
              <div className="md:col-span-6 flex items-center justify-end gap-2">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)} 
                  className="px-4 py-2 rounded border"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="bg-yellow-400 hover:bg-yellow-500 text-black px-4 py-2 rounded"
                  disabled={loading}
                >
                  {loading ? 'Saving...' : (editingId ? 'Update' : 'Add')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Book Details</h2>
              <button onClick={() => setViewing(null)} className="text-gray-500 hover:text-black">✕</button>
            </div>
            <div className="flex gap-4">
              <img 
                src={viewing.image || '/placeholder-book.jpg'} 
                alt={viewing.name} 
                className="w-28 h-36 object-cover rounded" 
              />
              <div>
                <div className="font-semibold text-lg">{viewing.name}</div>
                <div className="text-sm text-gray-600">{viewing.author} • {viewing.genre || '—'}</div>
                <div className="text-sm text-gray-500">Stock: {viewing.stock_id || 0}</div>
                <div className="font-bold">₹{viewing.price}</div>
                <div className="text-sm text-gray-500 mt-1">Book ID: {viewing.id}</div>
                <div className="text-sm text-gray-700 mt-2 max-w-md">{viewing.description || 'No description available'}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookManagement; 