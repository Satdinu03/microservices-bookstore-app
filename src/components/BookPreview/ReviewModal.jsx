import React, { useState, useEffect } from "react";
import TermsOfUse from "./TermsOfUse";
import reviewService from '../../services/reviewService';
import { useAuth } from '../../context/AuthContext';

const ReviewModal = ({ onClose, book, onReviewPosted, existingReview }) => {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [recommend, setRecommend] = useState(null);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [showTerms, setShowTerms] = useState(false);
  const [selectedTags, setSelectedTags] = useState([]);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  useEffect(() => {
    if (existingReview) {
      setRating(existingReview.rating);
      setReviewTitle(existingReview.title);
      setReviewText(existingReview.text);
      setSelectedTags(existingReview.tags || []);
      setRecommend(existingReview.recommend);
      setAgreedToTerms(true);
    }
  }, [existingReview]);

  const tags = [
    "Classic", "Inspirational", "Family", "Tear Jerker", "Laughed Out Loud",
    "Being in Love", "Strong Female Protagonist", "Beach Read", "High School",
    "Cultural", "Trending"
  ];

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };
  const handleSubmit = async () => {
    if (!agreedToTerms) {
      alert("Please agree to the terms and conditions before posting your review.");
      return;
    }

    if (!rating || !reviewTitle.trim() || !reviewText.trim()) {
      alert("Please fill in all required fields: rating, review title, and review text.");
      return;
    }

     const newReview = {
      userId: user?.id || 0, // Use actual user ID from auth context
      bookId: book.id,
      title: reviewTitle,
      text: reviewText,
      rating,
      tags: selectedTags,
      recommend: recommend === "yes",
    };

    try {
      // Call the microservice API to add the review
      const savedReview = await reviewService.addReview(newReview);
      
      if (typeof onReviewPosted === "function") {
        onReviewPosted(savedReview);
      }
      
      alert("Review posted successfully!");
      onClose();
    } catch (error) {
      console.error('Error posting review:', error);
      alert("Failed to post review. Please try again.");
    }
  };

  return (
    <div className="fixed top-0 left-0 w-full h-full backdrop-blur-sm flex justify-center items-center z-[1000]">
      <div className="relative bg-white p-5 w-[90%] max-w-[900px] rounded-lg overflow-y-auto max-h-[90vh] shadow-xl border border-gray-300">
        <button
          className="absolute top-2 right-2 bg-transparent border-none text-xl cursor-pointer text-gray-800 z-10"
          onClick={onClose}
        >
          X
        </button>

        <div className="flex gap-5 flex-col md:flex-row">
          <div className="flex-1 max-w-[200px]">
            <img src={book.image} alt={`${book.book_name} cover`} className="w-full rounded" />
            <p className="text-sm text-gray-500">{book.author}</p>
            <p className="font-bold">{book.book_name}</p>
          </div>

          <div className="flex-2 w-full">
            <label>Overall Rating*</label>
            <div className="flex text-yellow-500 text-2xl cursor-pointer mb-2">
              {[...Array(5)].map((_, index) => {
                const starValue = index + 1;
                return (
                  <span
                    key={index}
                    className={`transition-colors ${starValue <= (hover || rating) ? "text-yellow-500" : "text-gray-300"}`}
                    onClick={() => setRating(starValue)}
                    onMouseEnter={() => setHover(starValue)}
                    onMouseLeave={() => setHover(0)}
                  >
                    ★
                  </span>
                );
              })}
            </div>

            <input
              type="text"
              placeholder="Review Title*"
              className="w-full p-2 my-2 rounded border border-gray-300"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
            />

            <textarea
              placeholder="Tell others what you thought!"
              className="w-full p-2 my-2 rounded border border-gray-300"
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
            ></textarea>

            {/* <div className="mt-2">
              <label className="block">Add Photo</label>
              <input type="file" accept="image/*" multiple id="photoUpload" />
              <p className="text-sm text-gray-500">Add up to 6 photos</p>
            </div> */}

            <div className="mt-2">
              <p>Would you recommend this product to a friend?</p>
              <div className="flex gap-2 mt-2">
                <button
                  className={`px-4 py-2 border rounded transition ${recommend === "yes" ? "bg-blue-600 text-white border-blue-600" : "bg-white border-gray-300"}`}
                  onClick={() => setRecommend("yes")}
                >
                  Yes
                </button>
                <button
                  className={`px-4 py-2 border rounded transition ${recommend === "no" ? "bg-blue-600 text-white border-blue-600" : "bg-white border-gray-300"}`}
                  onClick={() => setRecommend("no")}
                >
                  No
                </button>
              </div>
            </div>

            <div className="mt-4">
              <p>Tag this Book</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {tags.map((tag) => (
                  <button
                    key={tag}
                    className={`px-3 py-2 border rounded transition ${selectedTags.includes(tag)
                      ? "bg-green-600 text-white border-green-600"
                      : "bg-gray-200 text-gray-800 border-gray-300"}`}
                    onClick={() => toggleTag(tag)}
                  >
                    {selectedTags.includes(tag) ? "✓ " : "+ "} {tag}
                  </button>
                ))}              </div>
            </div>

            <div className="mt-4">
              <input
                type="checkbox"
                id="terms"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
              />
              <label htmlFor="terms" className="ml-2">
                I agree to the <a href="#" onClick={(e) => {
                  e.preventDefault();
                  setShowTerms(true);
                }} className="text-blue-600 underline">terms & conditions</a>
              </label>
              <p className="text-sm text-gray-500 mt-1">
                You may receive emails regarding this submission. Any emails will include the ability to opt-out of future communications.
              </p>
            </div>

            <button
              onClick={handleSubmit}
              disabled={!agreedToTerms}
              className={`mt-5 font-bold py-3 px-5 rounded transition ${
                agreedToTerms ? "bg-red-600 hover:bg-red-700 text-white" : "bg-gray-400 text-gray-200 cursor-not-allowed"
              }`}
            >
              {existingReview ? "Update Review" : "Post Review"}
            </button>
          </div>
        </div>
      </div>

      {showTerms && <TermsOfUse onClose={() => setShowTerms(false)} />}
    </div>
  );
};

export default ReviewModal;







































// import React, { useState, useEffect } from "react";
// import TermsOfUse from "./TermsOfUse";

// const ReviewModal = ({ onClose, book, onReviewPosted, existingReview }) => {
//   const [rating, setRating] = useState(0);
//   const [hover, setHover] = useState(0);
//   const [recommend, setRecommend] = useState(null);
//   const [reviewTitle, setReviewTitle] = useState("");
//   const [reviewText, setReviewText] = useState("");
//   const [showTerms, setShowTerms] = useState(false);
//   const [selectedTags, setSelectedTags] = useState([]);
//   const [userName, setUserName] = useState("");
//   const [location, setLocation] = useState("");
//   const [email, setEmail] = useState("");
//   const [agreedToTerms, setAgreedToTerms] = useState(false);

//   useEffect(() => {
//     if (existingReview) {
//       setRating(existingReview.rating);
//       setReviewTitle(existingReview.title);
//       setReviewText(existingReview.text);
//       setSelectedTags(existingReview.tags || []);
//       setRecommend(existingReview.recommend);
//       setUserName(existingReview.userName);
//       setLocation(existingReview.location);
//       setEmail(existingReview.email);
//       setAgreedToTerms(true);
//     }
//   }, [existingReview]);

//   const tags = [
//     "Classic", "Inspirational", "Family", "Tear Jerker", "Laughed Out Loud",
//     "Being in Love", "Strong Female Protagonist", "Beach Read", "High School",
//     "Cultural", "Trending"
//   ];

//   const toggleTag = (tag) => {
//     setSelectedTags((prev) =>
//       prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
//     );
//   };

//   const handleSubmit = () => {
//     if (!agreedToTerms) {
//       alert("Please agree to the terms and conditions before posting your review.");
//       return;
//     }

//     const newReview = {
//       book_name: book.book_name,
//       author: book.author,
//       rating,
//       title: reviewTitle,
//       text: reviewText,
//       tags: selectedTags,
//       recommend,
//       userName,
//       location,
//       email,
//       date: new Date().toLocaleDateString(),
//     };

//     const storedReviews = localStorage.getItem("reviews");
//     const existingReviews = storedReviews ? JSON.parse(storedReviews) : [];

//     if (typeof existingReview === "object") {
//       newReview.index = existingReview.index;
//       existingReviews[existingReview.index] = newReview;
//     } else {
//       existingReviews.push(newReview);
//     }

//     localStorage.setItem("reviews", JSON.stringify(existingReviews));

//     if (typeof onReviewPosted === "function") {
//       onReviewPosted(newReview);
//     }

//     onClose();
//   };

//   return (
//     <div className="fixed top-0 left-0 w-full h-full backdrop-blur-sm flex justify-center items-center z-[1000]">
//       <div className="relative bg-white p-5 w-[90%] max-w-[900px] rounded-lg overflow-y-auto max-h-[90vh] shadow-xl border border-gray-300">
//         <button
//           className="absolute top-2 right-2 bg-transparent border-none text-xl cursor-pointer text-gray-800 z-10"
//           onClick={onClose}
//         >
//           X
//         </button>

//         <div className="flex gap-5 flex-col md:flex-row">
//           <div className="flex-1 max-w-[200px]">
//             <img src={book.image} alt={`${book.book_name} cover`} className="w-full rounded" />
//             <p className="text-sm text-gray-500">{book.author}</p>
//             <p className="font-bold">{book.book_name}</p>
//           </div>

//           <div className="flex-2 w-full">
//             <label>Overall Rating*</label>
//             <div className="flex text-yellow-500 text-2xl cursor-pointer mb-2">
//               {[...Array(5)].map((_, index) => {
//                 const starValue = index + 1;
//                 return (
//                   <span
//                     key={index}
//                     className={`transition-colors ${starValue <= (hover || rating) ? "text-yellow-500" : "text-gray-300"}`}
//                     onClick={() => setRating(starValue)}
//                     onMouseEnter={() => setHover(starValue)}
//                     onMouseLeave={() => setHover(0)}
//                   >
//                     ★
//                   </span>
//                 );
//               })}
//             </div>

//             <input
//               type="text"
//               placeholder="Review Title*"
//               className="w-full p-2 my-2 rounded border border-gray-300"
//               value={reviewTitle}
//               onChange={(e) => setReviewTitle(e.target.value)}
//             />

//             <textarea
//               placeholder="Tell others what you thought!"
//               className="w-full p-2 my-2 rounded border border-gray-300"
//               value={reviewText}
//               onChange={(e) => setReviewText(e.target.value)}
//             ></textarea>

//             <div className="mt-2">
//               <label className="block">Add Photo</label>
//               <input type="file" accept="image/*" multiple />
//               <p className="text-sm text-gray-500">Add up to 6 photos</p>
//             </div>

//             <div className="mt-2">
//               <p>Would you recommend this product to a friend?</p>
//               <div className="flex gap-2 mt-2">
//                 <button
//                   className={`px-4 py-2 border rounded transition ${recommend === "yes" ? "bg-blue-600 text-white border-blue-600" : "bg-white border-gray-300"}`}
//                   onClick={() => setRecommend("yes")}
//                 >
//                   Yes
//                 </button>
//                 <button
//                   className={`px-4 py-2 border rounded transition ${recommend === "no" ? "bg-blue-600 text-white border-blue-600" : "bg-white border-gray-300"}`}
//                   onClick={() => setRecommend("no")}
//                 >
//                   No
//                 </button>
//               </div>
//             </div>

//             <div className="mt-4">
//               <p>Tag this Book</p>
//               <div className="flex flex-wrap gap-2 mt-2">
//                 {tags.map((tag) => (
//                   <button
//                     key={tag}
//                     className={`px-3 py-2 border rounded transition ${selectedTags.includes(tag)
//                       ? "bg-green-600 text-white border-green-600"
//                       : "bg-gray-200 text-gray-800 border-gray-300"}`}
//                     onClick={() => toggleTag(tag)}
//                   >
//                     {selectedTags.includes(tag) ? "✓ " : "+ "} {tag}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             <div className="flex flex-wrap gap-4 mt-4">
//               <input type="text" placeholder="User Name" value={userName} onChange={(e) => setUserName(e.target.value)} className="flex-1 min-w-[150px] p-2 rounded border border-gray-300" />
//               <input type="text" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} className="flex-1 min-w-[150px] p-2 rounded border border-gray-300" />
//               <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="flex-1 min-w-[150px] p-2 rounded border border-gray-300" />
//             </div>

//             <div className="mt-4">
//               <input
//                 type="checkbox"
//                 id="terms"
//                 checked={agreedToTerms}
//                 onChange={(e) => setAgreedToTerms(e.target.checked)}
//               />
//               <label htmlFor="terms" className="ml-2">
//                 I agree to the <a href="#" onClick={(e) => {
//                   e.preventDefault();
//                   setShowTerms(true);
//                 }} className="text-blue-600 underline">terms & conditions</a>
//               </label>
//               <p className="text-sm text-gray-500 mt-1">
//                 You may receive emails regarding this submission. Any emails will include the ability to opt-out of future communications.
//               </p>
//             </div>

//             <button
//               onClick={handleSubmit}
//               disabled={!agreedToTerms}
//               className={`mt-5 font-bold py-3 px-5 rounded transition ${
//                 agreedToTerms ? "bg-red-600 hover:bg-red-700 text-white" : "bg-gray-400 text-gray-200 cursor-not-allowed"
//               }`}
//             >
//               {existingReview ? "Update Review" : "Post Review"}
//             </button>
//           </div>
//         </div>
//       </div>

//       {showTerms && <TermsOfUse onClose={() => setShowTerms(false)} />}
//     </div>
//   );
// };

// export default ReviewModal;
