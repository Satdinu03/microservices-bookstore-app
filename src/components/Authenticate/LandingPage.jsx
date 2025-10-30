import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-amber-100 to-sky-100 text-gray-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-72 h-72 bg-white !rounded-md mix-blend-multiply filter blur-xl opacity-10 "></div>
        {/* <div className="absolute top-40 right-20 w-96 h-96 bg-cyan-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 " style={{animationDelay: '1s'}}></div> */}
        <div className="absolute bottom-20 left-1/2 w-80 h-80 bg-pink-300 rounded-md mix-blend-multiply filter blur-xl opacity-10 " style={{animationDelay: '2s'}}></div>
      </div>


      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 scale-[0.67] origin-center">
                 <div className={`text-center ${isVisible ? 'animate-fade-in' : 'opacity-0'} mt-2`}>
            <h1 className="text-6xl md:text-8xl font-bold text-gray-900 mb-6 leading-tight whitespace-nowrap">Welcome to Book Hub</h1>
          <p className="text-xl md:text-2xl text-gray-600 mt-10 mb-12 max-w-3xl mx-auto leading-relaxed">
            Experience the future of authentication with our beautiful, secure, and user-friendly platform.
            Choose your path below to get started.
          </p>
        </div>

        {/* Login Options */}
        <div className={`grid md:grid-cols-2 gap-8 w-full max-w-4xl mt-10 ${isVisible ? 'animate-fade-in' : 'opacity-0'}`} style={{animationDelay: '0.3s'}}>
          {/* User Login Card */}
          <Link to="/user" className="group">
            <div className="rounded-3xl p-8 hover:scale-105 transform transition-all duration-300 cursor-pointer border border-gray-200 shadow-sm bg-white">
              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-3xl flex items-center justify-center group-hover:animate-pulse">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                  </svg>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-4">User Portal</h3>
                <p className="text-gray-700 text-lg mb-6">
                  Access your personal dashboard and manage your account with ease.
                </p>
                <div className="inline-flex items-center text-cyan-700 font-semibold group-hover:text-cyan-800 transition-colors">
                  Continue as User
                  <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                  </svg>
                </div>
              </div>
            </div>
          </Link>

          {/* Admin Login Card */}
          <Link to="/admin" className="group">
            <div className="rounded-3xl p-8 hover:scale-105 transform transition-all duration-300 cursor-pointer border border-gray-200 shadow-sm bg-white">
              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-3xl flex items-center justify-center group-hover:animate-pulse">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                  </svg>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-4">Admin Portal</h3>
                <p className="text-gray-700 text-lg mb-6">
                  Manage users, settings, and access administrative features.
                </p>
                <div className="inline-flex items-center text-orange-700 font-semibold group-hover:text-orange-800 transition-colors">
                  Continue as Admin
                  <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                  </svg>
                </div>
              </div>
            </div>
          </Link>
        </div>

              </div>

      {/* Footer removed as requested */}
    </div>
  );
};

export default LandingPage; 