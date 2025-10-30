import React from "react";

const OrderSummaryTable = ({ orderItems }) => {
  const totalItems = orderItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = subtotal >= 1500 ? 0 : 50;
  const totalAmount = subtotal + shippingFee;

  return (
    <div className="bg-yellow-100 p-4 rounded-md shadow-md w-[300px] max-w-full mx-auto">
      <h3 className="text-lg font-semibold mb-4 text-gray-800 text-center">
        Order Summary
      </h3>
      <div className="flex justify-center">
        <table className="text-sm border border-[2px] border-black border-collapse">
          <tbody>
            <tr>
              <td className="py-2 px-4 border border-[2px] border-black text-left">Items:</td>
              <td className="py-2 px-4 border border-[2px] border-black text-left">{totalItems}</td>
            </tr>
            <tr>
              <td className="py-2 px-4 border border-[2px] border-black text-left">Subtotal:</td>
              <td className="py-2 px-4 border border-[2px] border-black text-left">₹{subtotal.toFixed(2)}</td>
            </tr>
            <tr>
              <td className="py-2 px-4 border border-[2px] border-black text-left">Shipping Fee:</td>
              <td className="py-2 px-4 border border-[2px] border-black text-left">₹{shippingFee.toFixed(2)}</td>
            </tr>
            <tr>
              <td className="py-2 px-4 font-bold border border-[2px] border-black text-left">Amount to Pay:</td>
              <td className="py-2 px-4 font-bold text-green-600 border border-[2px] border-black text-left">
                ₹{totalAmount.toFixed(2)}
              </td>
            </tr>
            <tr>
              <td colSpan="2" className="py-2 px-2 font-bold text-green-600 text-center border border-[2px] border-black">
                Shipping Within Two Days
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderSummaryTable;
