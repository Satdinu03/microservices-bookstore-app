
import { useRef, useState } from "react";



export default function AnimatedReviewScroll() {

 const formRef = useRef(null);

 const [stars, setStars] = useState(0);



 const scrollToForm = () => {

   formRef.current?.scrollIntoView({ behavior: "smooth" });

 };



 return (

   <div className="p-6 max-w-2xl mx-auto">

     {/* Write a Review Button */}

     <button

       onClick={scrollToForm}

       className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition mb-10"

     >

       Write a Review

     </button>



     {/* Simulated previous reviews */}

     <div className="space-y-4 mb-10">

       <h2 className="text-xl font-semibold">Customer Reviews</h2>

       <p>Velavan: ⭐⭐⭐⭐⭐ - Great product!</p>

       <p>Anu: ⭐⭐⭐⭐ - Satisfied with the service.</p>

     </div>



     {/* Review Form Section */}

     <div ref={formRef} className="bg-gray-100 p-6 rounded-lg shadow-lg">

       <h3 className="text-xl font-bold mb-4">Leave a Review</h3>



       <form className="space-y-4">

         {/* Name Field */}

         <div>

           <label className="block mb-1 font-medium">Name</label>

           <input

             type="text"

             placeholder="Your name"

             className="w-full p-2 border border-gray-300 rounded-md"

           />

         </div>



         {/* Email Field */}

         <div>

           <label className="block mb-1 font-medium">Email</label>

           <input

             type="email"

             placeholder="you@example.com"

             className="w-full p-2 border border-gray-300 rounded-md"

           />

         </div>



         {/* Star Rating */}

         <div>

           <label className="block mb-1 font-medium">Rating</label>

           <div className="flex space-x-1 text-2xl cursor-pointer">

             {[1, 2, 3, 4, 5].map((star) => (

               <span

                 key={star}

                 onClick={() => setStars(star)}

                 className={star <= stars ? "text-yellow-500" : "text-gray-400"}

               >

                 ★

               </span>

             ))}

           </div>

         </div>



         {/* Review Text */}

         <div>

           <label className="block mb-1 font-medium">Review</label>

           <textarea

             placeholder="Write your review here..."

             rows="4"

             className="w-full p-2 border border-gray-300 rounded-md"

           ></textarea>

         </div>



         {/* Submit Button */}

         <button

           type="submit"

           className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition"

         >

           Submit Review

         </button>

       </form>

     </div>

   </div>

 );

}