import React, { useState, useEffect } from "react";
import reviewService from '../../services/reviewService';

const AdminReviewPanel = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllReviews = async () => {
      try {
        setLoading(true);
        const allReviews = await reviewService.getAllReviews();
        setReviews(allReviews);
      } catch (error) {
        console.error('Error fetching reviews:', error);
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAllReviews();
  }, []);

  const deleteReview = async (bookId, reviewId) => {
    try {
      await reviewService.deleteReview(bookId, reviewId);
      // Refresh the reviews list
      const updatedReviews = await reviewService.getAllReviews();
      setReviews(updatedReviews);
      alert('Review deleted successfully');
    } catch (error) {
      console.error('Error deleting review:', error);
      alert('Failed to delete review');
    }
  };

  if (loading) {
    return <div className="p-4">Loading reviews...</div>;
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Admin Review Panel</h2>
      {reviews.length === 0 ? (
        <p>No reviews available.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="border p-4 rounded shadow">
              <h4 className="font-bold">{review.title}</h4>
              <p className="text-sm">Book ID: {review.bookId} | User ID: {review.userId}</p>
              <p className="text-yellow-500">{"★".repeat(review.rating)}</p>
              <p>{review.text}</p>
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
              <button
                className="bg-red-500 text-white px-3 py-1 rounded mt-2"
                onClick={() => deleteReview(review.bookId, review.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReviewPanel;
