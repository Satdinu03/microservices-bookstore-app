// import Alchemist from "../../assets/books/Alchemist.jpeg";
// import Dark from "../../assets/books/dark.webp";
// import Ikigai from "../../assets/books/Ikigai.jpg";
// import Karl from "../../assets/books/Karl.jpg";
// import Subtle from "../../assets/books/Subtle.jpg";


// const books = [
//   {
//     title: "PMF IAS Indian Art and Culture for UPSC, State",
//     author: "Ajay Kumar C.",
//     discount: 46,
//     price: 296,
//     originalPrice: 549,
//     reviews: "No Review Yet",
//     image: Alchemist,
//   },
//   {
//     title: "PMF IAS General Science for UPSC, State PCS",
//     author: "PMF IAS",
//     discount: 44,
//     price: 302,
//     originalPrice: 540,
//     reviews: "No Review Yet",
//     image: Karl,
//   },
//   {
//     title: "DELHI UPSC Secrets: Prelims Made Easy",
//     author: "Vishal Narwad",
//     discount: 52,
//     price: 575,
//     originalPrice: 1197,
//     reviews: "No Review Yet",
//     image: Ikigai,
//   },
//   {
//     title: "CoComelon Little Learners Pocket Library",
//     author: "Cocomelon",
//     discount: 33,
//     price: 267,
//     originalPrice: 399,
//     reviews: "No Review Yet",
//     image: Subtle,
//   },
//   {
//     title: "Kagurabachi, Vol. 2",
//     author: "Takeru Hokazono",
//     discount: 37,
//     price: 754,
//     originalPrice: 1197,
//     reviews: "No Review Yet",
//     image: Dark,
//   },
//   {
//     title: "Atomic Habits",
//     author: "James Clear",
//     discount: 40,
//     price: 360,
//     originalPrice: 600,
//     reviews: "No Review Yet",
//     image: "",
//   },
//   {
//     title: "Ikigai: The Japanese Secret to a Long and Happy Life",
//     author: "Héctor García & Francesc Miralles",
//     discount: 35,
//     price: 325,
//     originalPrice: 500,
//     reviews: "No Review Yet",
//     image: "",
//   },
//   {
//     title: "The Psychology of Money",
//     author: "Morgan Housel",
//     discount: 45,
//     price: 275,
//     originalPrice: 499,
//     reviews: "No Review Yet",
//     image: "",
//   },
// ];


// const BookCard = () => {
//   return (
//     <div className="px-8 py-6">
//       <h2 className="text-2xl font-bold mb-2">New Arrivals</h2>
//       <p className="text-sm text-gray-600 mb-4">2569 results found • Sorted by Relevance</p>

//       <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
//         {books.map((book, index) => (
//           <div key={index} className="border p-4 rounded shadow-sm relative">
//             <span className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-1 rounded">
//               -{book.discount}%
//             </span>
//             <img src={book.image} alt={book.title} className="w-full h-40 object-cover mb-2" />
//             <h3 className="font-semibold text-sm">{book.title}</h3>
//             <p className="text-xs text-gray-600">{book.author}</p>
//             <p className="text-sm font-bold text-red-600">₹{book.price}</p>
//             <p className="text-xs line-through text-gray-500">₹{book.originalPrice}</p>
//             <p className="text-xs text-gray-500">{book.reviews}</p>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default BookCard;



import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import bookService from "../../services/bookService";

const BookCard = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        const allBooks = await bookService.getAllBooks();
        setBooks(allBooks);
      } catch (err) {
        console.error('Failed to fetch books:', err);
        setError('Failed to load books');
      } finally {
        setLoading(false);
      }
    };
    
    fetchBooks();
  }, []);
  
  if (loading) {
    return (
      <div className="px-8 py-6">
        <h2 className="text-2xl font-bold mb-2">All Books</h2>
        <div className="text-center py-8">
          <p className="text-gray-600">Loading books...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="px-8 py-6">
        <h2 className="text-2xl font-bold mb-2">All Books</h2>
        <div className="text-center py-8">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="px-8 py-6">
      <h2 className="text-2xl font-bold mb-2">All Books</h2>
      <p className="text-sm text-gray-600 mb-4">{books.length} results found • Sorted by Relevance</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {books.map((book) => (
          <Link to={`/book/${book.id}`} key={book.id}>
            <div className="border p-4 rounded shadow-sm relative hover:shadow-md transition-shadow duration-200">
              <span className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-1 rounded">
                New
              </span>
              <img 
                src={book.image || 'https://via.placeholder.com/160x200?text=Book'} 
                alt={book.name} 
                className="w-full h-40 object-cover mb-2"
                onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/160x200?text=Book'; }}
              />
              <h3 className="font-semibold text-sm">{book.name}</h3>
              <p className="text-xs text-gray-600">{book.author}</p>
              <p className="text-sm font-bold text-red-600">₹{book.price}</p>
              <p className="text-xs text-gray-500">Available</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default BookCard;

