import Alchemist from "../../assets/books/Alchemist.jpeg";
import Dark from "../../assets/books/dark.webp";
import Ikigai from "../../assets/books/Ikigai.jpg";
import Karl from "../../assets/books/Karl.jpg";
import Subtle from "../../assets/books/Subtle.jpg";

const books = [
  {
    id:1,
    title: "PMF IAS Indian",
    author: "Ajay Kumar C.",
    discount: 46,
    price: 296,
    originalPrice: 549,
    reviews: "No Review Yet",
    image: Alchemist,
    description: "A comprehensive guide to Indian art and culture for UPSC aspirants.",
    genre: "Non-Fiction",
    stockQuantity: 10,
  },
  {
    id:2,
    title: "PMF IAS General",
    author: "PMF IAS",
    discount: 44,
    price: 302,
    originalPrice: 540,
    reviews: "No Review Yet",
    image: Karl,
    description: "Covers essential science topics for competitive exams.",
    genre: "Non-Fiction",
    stockQuantity: 8,
  },
  {
    id:3,
    title: "DELHI UPSC",
    author: "Vishal Narwad",
    discount: 52,
    price: 575,
    originalPrice: 1197,
    reviews: "No Review Yet",
    image: Ikigai,
    description: "Strategies and tips to crack UPSC prelims efficiently.",
    genre: "Non-Fiction",
    stockQuantity: 5,
  },
  {
    id:4,
    title: "CoComelon Little",
    author: "Cocomelon",
    discount: 33,
    price: 267,
    originalPrice: 399,
    reviews: "No Review Yet",
    image: Subtle,
    description: "Fun and engaging books for early learners.",
    genre: "Fiction",
    stockQuantity: 15,
  },
  {
    id:5,
    title: "Kagurabachi",
    author: "Takeru Hokazono",
    discount: 37,
    price: 754,
    originalPrice: 1197,
    reviews: "No Review Yet",
    image: Dark,
    description: "Action-packed manga volume with stunning visuals.",
    genre: "Fantasy",
    stockQuantity: 0,
  },
];

export default books;
