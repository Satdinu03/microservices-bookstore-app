import React, { useEffect, useState } from 'react';

const SellerManagement = () => {
  const [sellers, setSellers] = useState([]);
  const [newSeller, setNewSeller] = useState({ name: '', email: '' });

  useEffect(() => {
    try {
      const raw = localStorage.getItem('admin_sellers');
      const list = raw ? JSON.parse(raw) : [];
      setSellers(Array.isArray(list) ? list : []);
    } catch { setSellers([]); }
  }, []);

  const persist = (next) => localStorage.setItem('admin_sellers', JSON.stringify(next));

  const addSeller = (e) => {
    e.preventDefault();
    if (!newSeller.name || !newSeller.email) return;
    const next = [...sellers, { id: Date.now(), ...newSeller, active: true }];
    setSellers(next);
    persist(next);
    setNewSeller({ name: '', email: '' });
  };

  const toggleActive = (id) => {
    const next = sellers.map((s) => (s.id === id ? { ...s, active: !s.active } : s));
    setSellers(next);
    persist(next);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Seller Management</h1>
      <form onSubmit={addSeller} className="flex gap-2 mb-4">
        <input value={newSeller.name} onChange={(e) => setNewSeller({ ...newSeller, name: e.target.value })} placeholder="Seller name" className="border rounded px-3 py-2" />
        <input value={newSeller.email} onChange={(e) => setNewSeller({ ...newSeller, email: e.target.value })} placeholder="Email" type="email" className="border rounded px-3 py-2" />
        <button className="bg-yellow-400 hover:bg-yellow-500 text-black px-4 py-2 rounded">Add Seller</button>
      </form>
      <div className="space-y-2">
        {sellers.map((s) => (
          <div key={s.id} className="flex items-center justify-between border rounded p-3 bg-white">
            <div>
              <div className="font-semibold">{s.name}</div>
              <div className="text-sm text-gray-600">{s.email}</div>
            </div>
            <button onClick={() => toggleActive(s.id)} className={`px-3 py-1 rounded ${s.active ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              {s.active ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SellerManagement; 