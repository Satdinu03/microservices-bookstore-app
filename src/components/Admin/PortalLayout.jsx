import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

const SidebarLink = ({ to, children }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `block px-4 py-2 rounded hover:bg-yellow-100 ${isActive ? 'bg-yellow-200 font-semibold' : ''}`
    }
  >
    {children}
  </NavLink>
);

const PortalLayout = () => {
  const navigate = useNavigate();
  const handleLogout = () => {
    try { localStorage.removeItem('bookhub_admin'); } catch {}
    navigate('/');
  };
  return (
    <div className="max-w-screen-2xl mx-auto px-6 py-6">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex">
          <aside className="w-64 bg-white border-r border-gray-200 p-4">
            <h2 className="text-xl font-bold mb-4">Admin Portal</h2>
            <nav className="space-y-1">
              <SidebarLink to="/admin/portal/books">Book Management</SidebarLink>
              {/* <SidebarLink to="/admin/portal/authors">Author Management</SidebarLink>
              <SidebarLink to="/admin/portal/categories">Category Management</SidebarLink> */}
              <SidebarLink to="/admin/portal/reviews">Review Management</SidebarLink>
            </nav>
            <button onClick={handleLogout} className="mt-6 w-full bg-yellow-400 hover:bg-yellow-500 text-black px-4 py-2 rounded">Log Out</button>
          </aside>
          <main className="flex-1 p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

export default PortalLayout; 