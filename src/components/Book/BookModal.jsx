import { useState, useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';

const BookModal = ({ type, book, onClose, onSave }) => {
  const [form, setForm] = useState({
    name: '', author: '', price: '', genre: '', description: '', image: ''
  });

  useEffect(() => {
    if (book) setForm(book);
  }, [book]);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageUpload = e => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm(prev => ({ ...prev, image: reader.result }));
    };
    if (file) reader.readAsDataURL(file);
  };

  const handleSubmit = e => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg w-full max-w-xl relative">
        {/* Close Icon */}
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-black">
          <FaTimes size={20} />
        </button>

        <h2 className="text-xl font-bold mb-4 capitalize">{type} Book</h2>

        {type === 'view' ? (
          <div className="space-y-2">
            {form.image && <img src={form.image} alt="Cover" className="w-32 h-32 object-cover rounded mb-2" />}
            <p><strong>Name:</strong> {form.name}</p>
            <p><strong>Author:</strong> {form.author}</p>
            <p><strong>Price:</strong> ₹{form.price}</p>
            <p><strong>Genre:</strong> {form.genre}</p>
            <p><strong>Description:</strong> {form.description}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <input name="name" value={form.name} onChange={handleChange} placeholder="Book Name" className="border p-2 rounded" />
            <input name="author" value={form.author} onChange={handleChange} placeholder="Author" className="border p-2 rounded" />
            <input name="price" value={form.price} onChange={handleChange} placeholder="Price" className="border p-2 rounded" />
            <input name="genre" value={form.genre} onChange={handleChange} placeholder="Genre" className="border p-2 rounded" />
            <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" className="border p-2 rounded col-span-2" />
            <input type="file" accept="image/*" onChange={handleImageUpload} className="col-span-2" />
            {form.image && <img src={form.image} alt="Preview" className="w-32 h-32 object-cover rounded col-span-2" />}
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded col-span-2">
              {type === 'edit' ? 'Update Book' : 'Add Book'}
            </button>
          </form>
        )}

        {/* Danger Close Button */}
        <button onClick={onClose} className="mt-4 bg-red-600 text-white px-4 py-2 rounded float-right">
          Close
        </button>
      </div>
    </div>
  );
}



export default BookModal;
