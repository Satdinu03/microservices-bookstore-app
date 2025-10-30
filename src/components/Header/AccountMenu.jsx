import React from "react";
import { Link } from "react-router-dom";

export default function AccountMenu({ isOpen, onToggle, menuItems }) {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className="flex items-center gap-1 hover:text-red-600 focus:outline-none"
      >
        <span className="text-sm">My Account ▾</span>
      </button>

      {isOpen && (
        <ul className="absolute right-0 mt-2 bg-white border shadow-lg rounded-md w-40 z-20">
          {menuItems.map(({ label, to }) => (
            <li key={label}>
              <Link
                to={to}
                className="block px-4 py-2 hover:bg-gray-100 text-gray-800"
                onClick={onToggle}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
