import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { API_CONFIG } from '../../config/api';

const AdminOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchAllOrders = async () => {
      if (!user?.id) return;
      
      try {
        const response = await fetch(`${API_CONFIG.ORDER_BASE_URL}/orders/all`, {
          credentials: 'include'
        });
        
        if (response.ok) {
          const orderList = await response.json();
          setOrders(Array.isArray(orderList) ? orderList.reverse() : []);
        } else {
          console.warn('Failed to fetch orders from API');
          setOrders([]);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
        setOrders([]);
      }
    };
    
    fetchAllOrders();
  }, [user?.id]);

  if (!orders.length) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">All Orders</h1>
        <p className="text-gray-600">No orders found in the system.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">All Orders</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="border rounded-lg bg-white shadow-sm p-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-3">
              <div>
                <div className="text-sm text-gray-500">Order ID</div>
                <div className="font-semibold">{order.orderId}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Customer ID</div>
                <div className="font-medium">{order.userId || 'N/A'}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Placed</div>
                <div className="font-medium">{new Date(order.orderDate).toLocaleString()}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Total</div>
                <div className="font-bold text-green-700">₹{order.originalPrice.toFixed(2)}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Payment</div>
                <div className="font-medium">{order.paymentMethod}</div>
              </div>
            </div>
            <div className="border-t pt-3">
              {order.items?.map((it, idx) => (
                <div key={`${order.orderId}-${it.bookId}-${idx}`} className="flex items-center justify-between text-sm py-2">
                  <div className="flex-1">
                    <div className="text-gray-800 font-medium">{it.bookTitle}</div>
                    <div className="text-gray-500 text-xs">{it.bookAuthor}</div>
                  </div>
                  <div className="text-gray-500 mx-4">Qty: {it.quantity}</div>
                  <div className="font-medium text-right">₹{it.totalBookItemPrice.toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminOrders;