import React, { useState } from 'react';
import { seedDatabase } from '../../utils/seedDatabase';

const DatabaseSeeder = () => {
  const [isSeeding, setIsSeeding] = useState(false);
  const [message, setMessage] = useState('');

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    setMessage('Seeding database...');
    
    try {
      await seedDatabase();
      setMessage('✅ Database seeded successfully! Books have been added to the database.');
    } catch (error) {
      setMessage('❌ Failed to seed database. Make sure AdminService is running on port 8080.');
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Database Seeder</h2>
      <p className="text-gray-600 mb-4">
        Click the button below to populate the database with sample book data.
      </p>
      
      <button
        onClick={handleSeedDatabase}
        disabled={isSeeding}
        className={`w-full py-2 px-4 rounded font-semibold ${
          isSeeding 
            ? 'bg-gray-400 cursor-not-allowed' 
            : 'bg-blue-500 hover:bg-blue-600 text-white'
        }`}
      >
        {isSeeding ? 'Seeding...' : 'Seed Database'}
      </button>
      
      {message && (
        <div className={`mt-4 p-3 rounded ${
          message.includes('✅') 
            ? 'bg-green-100 text-green-700' 
            : message.includes('❌')
            ? 'bg-red-100 text-red-700'
            : 'bg-blue-100 text-blue-700'
        }`}>
          {message}
        </div>
      )}
    </div>
  );
};

export default DatabaseSeeder;