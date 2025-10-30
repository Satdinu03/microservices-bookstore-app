// Database seeding utility to populate AdminService with static book data

const ADMIN_SERVICE_URL = 'http://localhost:8080/books';

const sampleBooks = [
  {
    name: "PMF IAS Indian Art and Culture for UPSC, State",
    author: "Ajay Kumar C.",
    price: 296.0,
    genre: "Non-Fiction",
    description: "A comprehensive guide to Indian art and culture for UPSC aspirants. This book covers all essential topics with detailed explanations and practice questions.",
    image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=400&fit=crop",
    stock_id: 10
  },
  {
    name: "PMF IAS General Science for UPSC, State PCS",
    author: "PMF IAS",
    price: 302.0,
    genre: "Non-Fiction", 
    description: "Covers essential science topics for competitive exams. Includes physics, chemistry, biology, and environmental science with current affairs integration.",
    image: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=300&h=400&fit=crop",
    stock_id: 8
  },
  {
    name: "DELHI UPSC Secrets: Prelims Made Easy",
    author: "Vishal Narwad",
    price: 575.0,
    genre: "Non-Fiction",
    description: "Strategies and tips to crack UPSC prelims efficiently. Contains proven methods and shortcuts used by successful candidates.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=400&fit=crop",
    stock_id: 5
  },
  {
    name: "CoComelon Little Learners Pocket Library",
    author: "Cocomelon",
    price: 267.0,
    genre: "Children",
    description: "Fun and engaging books for early learners. Perfect for developing reading skills in young children with colorful illustrations.",
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=300&h=400&fit=crop",
    stock_id: 15
  },
  {
    name: "Kagurabachi, Vol. 2",
    author: "Takeru Hokazono",
    price: 754.0,
    genre: "Manga",
    description: "Action-packed manga volume with stunning visuals. Follow the thrilling adventures in this critically acclaimed series.",
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=400&fit=crop",
    stock_id: 12
  },
  {
    name: "Atomic Habits",
    author: "James Clear",
    price: 360.0,
    genre: "Self-Help",
    description: "Transform your life with tiny changes that deliver remarkable results. A practical guide to building good habits and breaking bad ones.",
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop",
    stock_id: 20
  },
  {
    name: "Ikigai: The Japanese Secret to a Long and Happy Life",
    author: "Héctor García & Francesc Miralles",
    price: 325.0,
    genre: "Philosophy",
    description: "Discover your reason for being and live a fulfilling life. Learn the Japanese concept of ikigai and how to apply it to your daily routine.",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=400&fit=crop",
    stock_id: 18
  },
  {
    name: "The Psychology of Money",
    author: "Morgan Housel",
    price: 275.0,
    genre: "Finance",
    description: "Timeless lessons on wealth, greed, and happiness. Understand how psychology affects financial decisions and learn to make better money choices.",
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=300&h=400&fit=crop",
    stock_id: 25
  }
];

export const seedDatabase = async () => {
  console.log('Starting database seeding...');
  
  try {
    for (const book of sampleBooks) {
      try {
        const response = await fetch(`${ADMIN_SERVICE_URL}/addbook`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(book)
        });
        
        if (response.ok) {
          const savedBook = await response.json();
          console.log(`✅ Added book: ${book.name} (ID: ${savedBook.id})`);
        } else {
          const errorText = await response.text();
          console.error(`❌ Failed to add book: ${book.name} - ${response.status}: ${errorText}`);
        }
      } catch (error) {
        console.error(`❌ Error adding book ${book.name}:`, error.message);
      }
    }
    
    console.log('✅ Database seeding completed!');
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
  }
};

export default sampleBooks;