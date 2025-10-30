import React from "react";



const BookDetail = ({book}) => {
  return (
    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
      <img
        src={book.cover}
        alt={book.title}
        className="w-full object-cover rounded"
      />
      <div>
        <h1 className="text-3xl font-bold">{book.title}</h1>
        <p className="text-xl text-gray-600 mb-2">by {book.author}</p>
        <p className="text-lg mb-4">{book.description}</p>
        <p className="text-2xl font-semibold mb-4">${book.price.toFixed(2)}</p>
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default BookDetail;
