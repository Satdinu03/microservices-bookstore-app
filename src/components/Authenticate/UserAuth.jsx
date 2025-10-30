import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Toast from './Toast';
import { useAuthContext } from '../../context/AuthContext';

const UserAuth = ({ defaultMode = 'signin' }) => {
  const navigate = useNavigate();
  const { signupUser, loginUser, loading: authLoading, error: authError, clearError } = useAuthContext();
  const [isSignUp, setIsSignUp] = useState(defaultMode === 'signup');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Sync auth error with local error state
  useEffect(() => {
    if (authError) {
      setErrorMessage(authError);
      clearError();
    }
  }, [authError, clearError]);
  const [fieldErrors, setFieldErrors] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [touched, setTouched] = useState({ name: false, email: false, password: false, confirmPassword: false });
  const [rememberChecked, setRememberChecked] = useState(false);

  const nameRegex = /^[A-Za-z\s]{3,30}$/;
  const isStrongPassword = (pwd) => /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(pwd);

  useEffect(() => {
    setIsSignUp(defaultMode === 'signup');
    setFormData({ name: '', email: '', password: '', confirmPassword: '' });
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(false);
    setTouched({ name: false, email: false, password: false, confirmPassword: false });
    setRememberChecked(false);
  }, [defaultMode]);



  // Live validation
  useEffect(() => {
    const next = { name: '', email: '', password: '', confirmPassword: '' };

    if (!isValidEmail(formData.email)) {
      if (formData.email) next.email = 'Enter a valid email';
    }

    if (isSignUp) {
      if (!nameRegex.test(formData.name)) {
        if (formData.name) next.name = 'Use 3-30 letters and spaces only';
      }
      if (!isStrongPassword(formData.password)) {
        if (formData.password) next.password = 'Min 8, 1 uppercase, 1 number, 1 special char';
      }
      if (formData.confirmPassword && formData.password !== formData.confirmPassword) {
        next.confirmPassword = 'Passwords do not match';
      }
    } else {
      if (!isStrongPassword(formData.password)) {
        if (formData.password) next.password = 'Min 8, 1 uppercase, 1 number, 1 special char';
      }
    }

    setFieldErrors(next);
  }, [formData, isSignUp]);

  // Auto-hide alerts
  useEffect(() => {
    if (errorMessage || successMessage) {
      const t = setTimeout(() => {
        setErrorMessage('');
        setSuccessMessage('');
      }, 2500);
      return () => clearTimeout(t);
    }
  }, [errorMessage, successMessage]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setTouched((t) => ({ ...t, [e.target.name]: true }));
    setErrorMessage('');
    setSuccessMessage('');
  };

  const isValidEmail = (email) => /[^\s@]+@[^\s@]+\.[^\s@]+/.test(email);
  const passwordStrength = (pwd) => {
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[a-z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score; // 0-5
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(true);

    if (!isValidEmail(formData.email)) {
      setErrorMessage('Please enter a valid email address');
      setIsLoading(false);
      return;
    }

    if (isSignUp) {
      if (formData.password !== formData.confirmPassword) {
        setErrorMessage('Passwords do not match');
        setIsLoading(false);
        return;
      }
      if (passwordStrength(formData.password) < 3) {
        setErrorMessage('Please use a stronger password');
        setIsLoading(false);
        return;
      }

      // Call microservice for user signup
      try {
        const userData = {
          fullName: formData.name,
          email: formData.email,
          password: formData.password,
          phoneNumber: null // Set phone as null for users
        };
        await signupUser(userData);
        setSuccessMessage('Account created successfully. Redirecting to sign in...');
        setIsLoading(false);
        setTimeout(() => {
          setIsSignUp(false);
          setSuccessMessage('Account created successfully. Please sign in.');
          setFormData({ name: '', email: formData.email, password: '', confirmPassword: '' });
        }, 1000);
      } catch (error) {
        setIsLoading(false);
      }
      return;
    }

    // Call microservice for user login
    try {
      await loginUser({
        email: formData.email,
        password: formData.password
      });
      setSuccessMessage('Logged in successfully.');
      setIsLoading(false);
      navigate('/');
    } catch (error) {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setFormData({ name: '', email: '', password: '', confirmPassword: '' });
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(false);
  };

  const handleGoogle = async () => {
    setSuccessMessage(formData.email ? `${formData.email} - Google account logged in.` : 'Google account logged in.');
    console.log('Google sign-in demo');
  };

  const handleMicrosoft = async () => {
    setSuccessMessage(formData.email ? `${formData.email} - Microsoft account logged in.` : 'Microsoft account logged in.');
    console.log('Microsoft sign-in demo');
  };

  const signInValid = !!formData.email && !!formData.password && !fieldErrors.email && !fieldErrors.password;
  const signUpValid = !!formData.name && !!formData.email && !!formData.password && !!formData.confirmPassword && !fieldErrors.name && !fieldErrors.email && !fieldErrors.password && !fieldErrors.confirmPassword;

  const markTouched = (field) => setTouched((t) => ({ ...t, [field]: true }));

  const redirectFocus = (selector) => setTimeout(() => { const el = document.querySelector(selector); if (el) el.focus(); }, 0);
  const handleSignInPasswordFocus = (e) => {
    if (!isValidEmail(formData.email)) {
      e.preventDefault();
      markTouched('email');
      redirectFocus('input[name="email"]');
    }
  };
  const handleSignInCheckboxFocus = (e) => {
    if (!signInValid) {
      e.preventDefault();
      if (!isValidEmail(formData.email)) {
        markTouched('email');
        redirectFocus('input[name="email"]');
      } else {
        markTouched('password');
        redirectFocus('input[name="password"]');
      }
    }
  };

  const handleSignUpEmailFocus = (e) => {
    if (!nameRegex.test(formData.name)) {
      e.preventDefault();
      markTouched('name');
      redirectFocus('input[name="name"]');
    }
  };
  const handleSignUpPasswordFocus = (e) => {
    if (!isValidEmail(formData.email)) {
      e.preventDefault();
      markTouched('email');
      redirectFocus('input[name="email"]');
    }
  };
  const handleSignUpConfirmFocus = (e) => {
    if (!isStrongPassword(formData.password)) {
      e.preventDefault();
      markTouched('password');
      redirectFocus('input[name="password"]');
    }
  };

  return (
    <div className="h-screen bg-white  text-xl text-gray-900 relative overflow-hidden">
      {/* Small toast notifications */}
      <Toast
        type={errorMessage ? 'error' : 'success'}
        message={errorMessage || successMessage}
        onClose={() => { setErrorMessage(''); setSuccessMessage(''); }}
      />

      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-64 h-64 bg-amber-200 rounded-full mix-blend-multiply filter blur-xl opacity-5 animate-bounce-slow"></div>
        <div className="absolute top-40 right-20 w-80 h-80 bg-yellow-200 rounded-full mix-blend-multiply filter blur-xl opacity-5 animate-bounce-slow" style={{animationDelay: '1s'}}></div>
        <div className="absolute bottom-20  left-80 w-72 h-72 bg-amber-200 rounded-full mix-blend-multiply filter blur-xl opacity-5 animate-bounce-slow" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-10  right-80 w-72 h-72 bg-amber-200 rounded-full mix-blend-multiply filter blur-xl opacity-5 animate-bounce-slow" style={{animationDelay: '2s'}}></div>
      </div>

      <div className="absolute top-6 left-6 z-20">
        <Link to="/" className="flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-300 group">
          <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
          </svg>
        </Link>
      </div>

      														<div className="relative z-10 flex items-center justify-center min-h-screen px-4 py-8">
																<div className="w-full max-w-xl scale-[0.67] origin-top">
										  												  <div className="text-center mb-8 animate-fade-in">
													<h1 className="text-4xl font-bold text-gray-900 mb-2">User Portal</h1>
													<p className="text-gray-700 text-xl">{isSignUp ? 'Welcome! Please Create your Account' : 'Welcome back! Please sign in to your account'}</p>
												</div>

          								<div className="rounded-3xl p-8 relative overflow-hidden animate-fade-in border border-gray-200 shadow-sm bg-white focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-400 focus-within:ring-offset-2 focus-within:ring-offset-white transition-all duration-300" style={{animationDelay: '0.2s'}}>
									<div className="flex mb-8 bg-gray-100 rounded-[28px] p-1">
              <button
                onClick={() => !isSignUp && toggleMode()}
                className={`flex-1 py-3 text-center rounded-[28px] transition-all duration-300 ${
                  !isSignUp 
                    ? 'bg-yellow-400 text-white shadow' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => isSignUp && toggleMode()}
                className={`flex-1 py-3 text-center rounded-[28px] transition-all duration-300 ${
                  isSignUp 
                    ? 'bg-yellow-400 text-white shadow' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Sign Up
              </button>
            </div>

            																									<div className="relative h-[28rem] overflow-hidden">
              {/* Sign In */}
              								<div className={`absolute inset-0 transform transition-all duration-500 ease-in-out ${
									isSignUp 
										? '-translate-x-full opacity-0 scale-95 blur-0 z-0 pointer-events-none' 
										: 'translate-x-0 opacity-100 scale-100 blur-0 z-10 ring-1 ring-white/10 shadow-2xl'
								}`}>
                									<form onSubmit={handleSubmit} className="space-y-6">
										<div>
																							<label className="block text-2xl text-gray-900 font-semibold mb-2">Email</label>
                      <input
											  type="email"
											  name="email"
											  value={formData.email}
											  onChange={handleInputChange}
											  onBlur={() => markTouched('email')}
											  className="w-full text-xl px-4 py-3 bg-white border border-gray-200 rounded-[28px] text-gray-900 placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all duration-300"
											  placeholder="Enter your email"
											  required
											/>
                  </div>
                  
                  <div>
                    <label className="block text-2xl text-gray-900 font-semibold mb-2">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        onBlur={() => markTouched('password')}
                        onFocus={handleSignInPasswordFocus}
                        className="w-full text-xl px-4 py-3 bg-white border border-gray-200 rounded-[28px] text-gray-900 placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all duration-300"
                        placeholder="Enter your password"
                        required
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-800" aria-label="Toggle password visibility">
                        {showPassword ? (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19.5c-5.523 0-10-4.477-10-10 0-1.01.15-1.985.429-2.904M6.219 6.219A9.956 9.956 0 0112 4.5c5.523 0 10 4.477 10 10 0 1.674-.412 3.252-1.137 4.646M3 3l18 18" />
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                    <p className="text-red-400 text-base mt-1 font-medium">{(touched.password || formData.password) && fieldErrors.password ? fieldErrors.password : '\u00A0'}</p>
                  </div>

                  <div className="flex items-center">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2 rounded" required checked={rememberChecked} onChange={(e) => setRememberChecked(e.target.checked)} onFocus={handleSignInCheckboxFocus} />
                      <span className="text-gray-900 text-xl font-medium">Remember me</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || !signInValid || !rememberChecked}
                    className="w-full bg-yellow-400 text-white py-3 rounded-[28px] font-semibold hover:bg-yellow-500 transform hover:scale-[1.01] transition-all duration-300 shadow disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <span className="inline-flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                        </svg>
                        Signing in...
                      </span>
                    ) : 'Sign In'}
                  </button>
                </form>
              </div>

              {/* Sign Up */}
              								<div className={`absolute inset-0 transform transition-all duration-500 ease-in-out ${
									isSignUp 
										? 'translate-x-0 opacity-100 scale-100 blur-0 z-10 ring-1 ring-white/10 shadow-2xl' 
										: 'translate-x-full opacity-0 scale-95 blur-0 z-0 pointer-events-none'
								}`}>
                <div className="h-full overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pr-1">
                  										<form onSubmit={handleSubmit} className="space-y-4">
											<div>
												<label className="block text-2xl text-gray-900 font-semibold mb-2">Full Name</label>
												<input
												  type="text"
												  name="name"
												  value={formData.name}
												  onChange={handleInputChange}
												  onBlur={() => markTouched('name')}
												  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-[28px] text-gray-900 placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all duration-300"
												  placeholder="Enter your full name"
												  required
												/>
                      <p className="text-red-400 text-base mt-1 font-medium">{(touched.name || formData.name) && fieldErrors.name ? fieldErrors.name : '\u00A0'}</p>
											</div>

											<div>
												<label className="block text-2xl text-gray-900 font-semibold mb-2">Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        onBlur={() => markTouched('email')}
                        onFocus={handleSignUpEmailFocus}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-[28px] text-gray-900 placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all duration-300"
                        placeholder="Enter your email"
                        required
                      />
                      <p className="text-red-400 text-base mt-1 font-medium">{(touched.email || formData.email) && fieldErrors.email ? fieldErrors.email : '\u00A0'}</p>
                    </div>
                    
                    <div>
                      <label className="block text-2xl text-gray-900 font-semibold mb-2">Password</label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          onBlur={() => markTouched('password')}
                          onFocus={handleSignUpPasswordFocus}
                          className="w-full px-4 py-3 bg-white border border-gray-200 rounded-[28px] text-gray-900 placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all duration-300"
                          placeholder="Create a password"
                          required
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-800" aria-label="Toggle password visibility">
                          {showPassword ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19.5c-5.523 0-10-4.477-10-10 0-1.01.15-1.985.429-2.904M6.219 6.219A9.956 9.956 0 0112 4.5c5.523 0 10 4.477 10 10 0 1.674-.412 3.252-1.137 4.646M3 3l18 18" />
                            </svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          )}
                        </button>
                      </div>
                      <p className="text-red-400 text-base mt-1 font-medium">{(touched.password || formData.password) && fieldErrors.password ? fieldErrors.password : '\u00A0'}</p>
                    </div>

                    <div>
                      <label className="block text-2xl text-gray-900 font-semibold mb-2">Confirm Password</label>
                      <div className="relative">
                        <input
                          type={showConfirm ? 'text' : 'password'}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          onBlur={() => markTouched('confirmPassword')}
                          onFocus={handleSignUpConfirmFocus}
                          className="w-full px-4 py-3 bg-white border border-gray-200 rounded-[28px] text-gray-900 placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all duration-300"
                           placeholder="Confirm your password"
                          required
                        />
                        <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-800" aria-label="Toggle confirm password visibility">
                          {showConfirm ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19.5c-5.523 0-10-4.477-10-10 0-1.01.15-1.985.429-2.904M6.219 6.219A9.956 9.956 0 0112 4.5c5.523 0 10 4.477 10 10 0 1.674-.412 3.252-1.137 4.646M3 3l18 18" />
                            </svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          )}
                        </button>
                      </div>
                      <p className="text-red-400 text-base mt-1 font-medium">{(touched.confirmPassword || formData.confirmPassword) && fieldErrors.confirmPassword ? fieldErrors.confirmPassword : '\u00A0'}</p>
                    </div>

                    <div className="flex items-center">
                      <input type="checkbox" className="mr-2 rounded" required />
                      <span className="text-gray-900 text-base font-medium">
                        I agree to the <a href="#" className="text-gray-900 hover:text-gray-900">Terms & Conditions</a>
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading || !signUpValid}
                      className="w-full bg-yellow-400 text-white py-3 rounded-[28px] font-semibold hover:bg-yellow-500 transform hover:scale-[1.01] transition-all duration-300 shadow disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? (
                        <span className="inline-flex items-center justify-center">
                          <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                          </svg>
                          Creating account...
                        </span>
                      ) : 'Create Account'}
                    </button>
                  </form>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/20">
              <p className="text-center text-gray-600 text-base mb-4">Or continue with</p>
              <div className="grid grid-cols-2 gap-4">
                <button onClick={handleGoogle} className="flex items-center justify-center px-4 py-3 bg-white border border-gray-200 rounded-[28px] hover:bg-gray-50 text-gray-700 transition-all duration-300">
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77 h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98 .66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18 v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22 .81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06 .56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  <span className="text-gray-700 text-base font-medium">Google</span>
                </button>
                <button onClick={handleMicrosoft} className="flex items-center justify-center px-4 py-3 bg-white border border-gray-200 rounded-[28px] hover:bg-gray-50 text-gray-700 transition-all duration-300">
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <rect x="1" y="1" width="10" height="10" fill="#F25022" />
                    <rect x="13" y="1" width="10" height="10" fill="#7FBA00" />
                    <rect x="1" y="13" width="10" height="10" fill="#00A4EF" />
                    <rect x="13" y="13" width="10" height="10" fill="#FFB900" />
                  </svg>
                  <span className="text-gray-700 text-base font-medium">Microsoft</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserAuth; 