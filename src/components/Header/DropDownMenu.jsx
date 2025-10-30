import React from "react";
import { Link } from "react-router-dom";

export default function DropdownMenu({ 
  id,         // unique key, e.g. "new-arrivals"
  label,      // link text, e.g. "New Arrivals"
  items,      // array of strings for dropdown
  isOpen,     // boolean: whether to show
  onToggle    // () => void
}) {
  return (
    <li className="relative">
      <button
        onClick={onToggle}
        className={`cursor-pointer hover:text-red-600 focus:outline-none ${isOpen ? "text-red-600" : ""}`}
      >
        {label} ▾
      </button>

      {isOpen && (
        <ul className="absolute top-full left-0 mt-2 bg-white border shadow-lg rounded-md w-48 z-20">
          {items.map(option => {
            const slug = option
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/(^-|-$)/g, "");
            return (
              <li key={option}>
                <Link
                  to={`/${id}/${slug}`}
                  className="block px-4 py-2 hover:bg-gray-100 text-gray-800"
                  onClick={onToggle}
                >
                  {option}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
}
