import React from "react";
import { Link } from "react-router-dom";

const OrderReviewTable = ({ orderItems, totalPrice, totalBookPrice, shippingFee }) => {
  if (!orderItems || orderItems.length === 0) {
    return <div className="text-center text-gray-600">No items in the order.</div>;
  }

  return (
    <div className="overflow-x-auto w-[700px]">
      <table className="text-base bg-amber-100 border border-black border-opacity-30 w-full">
        <thead>
          <tr>
            <th className="text-left px-6 py-4 border-b">Product</th>
            <th className="text-left px-6 py-4 border-b">Price</th>
            <th className="text-left px-6 py-4 border-b">Qty</th>
            <th className="text-left px-6 py-4 border-b">Total</th>
          </tr>
        </thead>
        <tbody>
          {orderItems.map((item, index) => (
            <tr key={index} className="border-b">
              <td className="text-left px-6 py-4">
                <div className="flex items-center gap-3">
                  {item.image && (
                    <Link to={`/book/${item.id ?? index}`}>
                      <img src={item.image} alt={item.productName} className="w-12 h-16 object-cover rounded" />
                    </Link>
                  )}
                  <Link to={`/book/${item.id ?? index}`} className="text-blue-700 hover:underline">
                    {item.productName}
                  </Link>
                </div>
              </td>
              <td className="text-left px-6 py-4">₹{item.price}</td>
              <td className="text-left px-6 py-4">{item.quantity}</td>
              <td className="text-left px-6 py-4">₹{(item.price * item.quantity).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="font-semibold bg-amber-200">
            <td colSpan="3" className="text-right px-6 py-4">Total Book Price:</td>
            <td className="text-left px-6 py-2">₹{totalBookPrice.toFixed(2)}</td>
          </tr>
          <tr className="font-semibold bg-amber-200">
            <td colSpan="3" className="text-right px-6 py-4">Shipping Fee:</td>
            <td className="text-left px-6 py-2">₹{shippingFee.toFixed(2)}</td>
          </tr>
          <tr className="font-bold bg-amber-300">
            <td colSpan="3" className="text-right px-6 py-4">Amount to Pay:</td>
            <td className="text-left px-6 py-2">₹{totalPrice.toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default OrderReviewTable;
