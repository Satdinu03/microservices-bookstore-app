import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaUserCircle, FaHeart, FaShoppingCart } from "react-icons/fa";
import { Link } from "react-router-dom";
import bookService from "../../services/bookService";
import { useAuth, useAuthActions } from "../../context/AuthContext";

const MENU_DATA = {
  genre: [
    "Fiction",
    "Non-Fiction",
    "Science Fiction",
    "Fantasy",
    "Mystery",
    "Romance",
  ],
  author: [
    "James Clear",
    "Paulo Coelho",
    "Vishal Narwad",
    "Cocomelon",
    "Takeru Hokazono",
  ],
  account: [
    { label: "Profile", to: "/account/profile" },
    { label: "Orders", to: "/account/orders" },
    { label: "Log Out", to: "/logout" },
  ],
  adminAccount: [
    { label: "Orders", to: "/admin/portal/orders" },
  ],
};

const NAV_ITEMS = [
  ["genre", "Genre"],
  ["author", "Author"],
];

export default function Navbar() {
  const [openKey, setOpenKey] = useState(null);
  const [anchorRect, setAnchorRect] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  
  // Use AuthContext for authentication state
  const { user, isAuthenticated } = useAuth();
  const { logout } = useAuthActions();
  
  // Check if user is admin or in admin portal
  const isAdmin = user?.role === 'ROLE_ADMIN';
  const isAdminPortal = location.pathname.startsWith('/admin/portal');
  const [uniqueAuthors, setUniqueAuthors] = useState([]);
  const [uniqueGenres, setUniqueGenres] = useState([]);

  useEffect(() => {
    const fetchAuthorsAndGenres = async () => {
      try {
        const books = await bookService.getAllBooks();
        const authors = Array.from(new Set(books.map((b) => (b.author || '').trim()).filter(Boolean)));
        const genres = Array.from(new Set(books.map((b) => (b.genre || '').trim()).filter(Boolean)));
        setUniqueAuthors(authors);
        setUniqueGenres(genres);
      } catch (error) {
        console.error('Failed to fetch authors and genres:', error);
      }
    };
    fetchAuthorsAndGenres();
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpenKey(null);
        setSearchResults([]);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  // Remove local auth state management - now handled by AuthContext

  const handleLoginClick = () => {
    navigate("/landing");
  };

  const handleLogout = () => {
    logout();
    if (isAdminPortal) {
      navigate('/');
    } else {
      navigate('/');
    }
  };

  const handleClick = (key) => (e) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    setAnchorRect(rect);
    setOpenKey((prev) => (prev === key ? null : key));
  };

  const renderDropdown = () => {
    if (!openKey || !anchorRect) return null;
    const isAccount = openKey === "account";
    const isAuthor = openKey === "author";
    
    let list;
    if (isAccount) {
      list = (isAdmin || isAdminPortal) ? MENU_DATA.adminAccount : MENU_DATA.account;
    } else {
      list = MENU_DATA[openKey];
    }
    
    const isGenre = openKey === "genre";
    let options;
    if (isAuthor) {
      options = uniqueAuthors;
    } else if (isGenre) {
      options = uniqueGenres;
    } else {
      options = list;
    }

    return (
      <div
        className="absolute bg-white border shadow-lg rounded-md overflow-hidden z-50"
        style={{
          top: anchorRect.bottom + 4,
          left: anchorRect.left,
          minWidth: 180,
        }}
      >
        <ul>
          {options.map((item) => {
            if (isAccount) {
              if (item.label === 'Log Out') {
                if (!isAuthenticated) return null;
                return (
                  <li key={item.label}>
                    <button
                      className="w-full text-left block px-4 py-2 hover:bg-gray-100 text-gray-800"
                      onClick={() => { setOpenKey(null); handleLogout(); }}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              }

              // Hide Profile for admin users
              if (item.label === 'Profile' && (isAdmin || isAdminPortal)) {
                return null;
              }
              return (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="block px-4 py-2 hover:bg-gray-100 text-gray-800"
                    onClick={() => setOpenKey(null)}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            } else {
              return (
                <li key={item}>
                  <button
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-gray-800 whitespace-nowrap"
                    onClick={() => handleDropdownSelect(openKey, item)}
                  >
                    {item}
                  </button>
                </li>
              );
            }
          })}
        </ul>
      </div>
    );
  };

  const handleDropdownSelect = (key, item) => {
    setOpenKey(null);
    if (key === 'author') {
      navigate(`/books/author/${encodeURIComponent(item)}`);
      return;
    }
    if (key === 'genre') {
      navigate(`/books/genre/${encodeURIComponent(item)}`);
      return;
    }
  };

  const handleSearchChange = async (e) => {
    const raw = e.target.value;
    setSearchTerm(raw);
    const term = raw.trim();
    if (!term) {
      setSearchResults([]);
      return;
    }
    try {
      const results = await bookService.filterBooks({ title: term });
      setSearchResults(results.slice(0, 8));
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults([]);
    }
  };

  return (
    <header ref={containerRef} className="fixed top-0 left-0 right-0 w-full shadow-sm border-b bg-white z-50">
      <div className="flex items-center justify-between bg-yellow-400 px-8 py-3 max-w-screen-xl mx-auto relative">
        <Link to={isAdminPortal ? "/admin/portal" : "/"} className="text-3xl font-extrabold !text-black">
          BOOKHUB
        </Link>

        {!isAdminPortal && (
          <div className="relative flex-1 mx-6">
            <input
              type="text"
              placeholder="Search By Title, Author, Publisher Or ISBN"
              className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-400"
              value={searchTerm}
              onChange={handleSearchChange}
            />

            {searchTerm && (
              <div className="absolute bg-white border rounded shadow-md mt-1 max-w-[600px] w-full z-50">
                {searchResults.length > 0 ? (
                  <ul className="divide-y">
                    {searchResults.map((book) => (
                      <li key={book.id} className="hover:bg-gray-50">
                        <Link 
                          to={`/book/${book.id}`} 
                          className="flex items-center gap-4 px-4 py-3 block"
                          onClick={() => {
                            setSearchTerm('');
                            setSearchResults([]);
                          }}
                        >
                          <img
                            src={book.image}
                            alt={book.name || book.title}
                            className="w-16 h-20 object-cover rounded-md border"
                          />
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-800 hover:underline">
                              {book.name || book.title}
                            </h3>
                            <p className="text-sm text-gray-600">by {book.author}</p>
                            <p className="text-xs text-gray-500 line-clamp-1">{book.description}</p>
                            <div className="mt-1 text-sm">
                              <span className="text-red-600 font-bold">₹{book.price}</span>
                            </div>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-4 py-3 text-sm text-gray-500">No results</div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-6">
          {!(isAuthenticated || isAdmin) && (
            <button
              onClick={handleLoginClick}
              className="flex items-center gap-1 focus:outline-none hover:font-bold hover:text-black"
            >
              <span className="text-sm">Login</span>
            </button>
          )}

          <div className="relative">
            <button
              onClick={handleClick("account")}
              className="flex items-center gap-1 focus:outline-none font-bold hover:text-black"
            >
              <FaUserCircle size={20} />
              <span className="text-sm">My Account</span>
              <span className="ml-1">▾</span>
            </button>

            {openKey === "account" && (
              <div
                className="absolute bg-white border shadow-lg rounded-md overflow-hidden z-50 mt-2"
                style={{
                  top: '100%',
                  right: 0,
                  minWidth: 180,
                }}
              >
                <ul>
                  {((isAdmin || isAdminPortal) ? MENU_DATA.adminAccount : MENU_DATA.account).map((item) => {
                    if (item.label === 'Log Out') {
                      if (!isAuthenticated) return null;
                      return (
                        <li key={item.label}>
                          <button
                            className="w-full text-left block px-4 py-2 hover:bg-gray-100 text-gray-800"
                            onClick={() => { setOpenKey(null); handleLogout(); }}
                          >
                            {item.label}
                          </button>
                        </li>
                      );
                    }
                    // Hide Profile for admin users
                    if (item.label === 'Profile' && (isAdmin || isAdminPortal)) {
                      return null;
                    }
                    return (
                      <li key={item.label}>
                        <Link
                          to={item.to}
                          className="block px-4 py-2 hover:bg-gray-100 text-gray-800"
                          onClick={() => setOpenKey(null)}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          {!isAdmin && !isAdminPortal && (
            <>
              <Link to="/wishlist">
                <FaHeart size={20} className="text-white hover:text-red-600" />
              </Link>
              <Link to="/cart">
                <FaShoppingCart size={20} className="text-white hover:text-red-600" />
              </Link>
            </>
          )}
        </div>
      </div>

      <nav className="bg-white border-t">
        <div className="px-8 py-2 max-w-screen-xl mx-auto">
          {!isAdminPortal ? (
            <ul className="flex items-center overflow-x-auto whitespace-nowrap">
              {NAV_ITEMS.map(([key, label], idx) => (
                <li key={key} className="flex items-center">
                  <button
                    onClick={handleClick(key)}
                    className={`focus:outline-none ${
                      openKey === key ? "font-bold text-yellow-400" : "hover:font-bold hover:text-yellow-400"
                    }`}
                  >
                    {label}
                  </button>
                  {idx < NAV_ITEMS.length - 1 && (
                    <span className="mx-3 text-gray-400 select-none">|</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <span className="text-sm text-gray-600">Admin Dashboard</span>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Online</span>
              </div>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span>System Status: Active</span>
                <span>•</span>
                <span>Last Updated: {new Date().toLocaleDateString()}</span>
              </div>
            </div>
          )}
        </div>
      </nav>

      {(openKey === "genre" || openKey === "author") && renderDropdown()}
    </header>
  );
}
