import React from "react";

const TermsOfUse = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-transparent backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-[40px] max-w-3xl w-full shadow-2xl overflow-y-auto max-h-[90vh] relative font-sans custom-scroll">
        <button
          className="absolute top-4 right-4 text-xl text-gray-500 hover:text-red-600 transition duration-200"
          onClick={onClose}
        >
          ×
        </button>
        <h2 className="text-3xl font-bold mb-4 text-gray-800">Terms and Conditions of Purchase</h2>

        <ol className="list-decimal pl-6 space-y-4 text-gray-700 text-[15px] leading-relaxed">
          <li>
            <strong>Product Information:</strong>

            We strive to provide accurate and current descriptions of all listed products. However, we do not guarantee that all content is error-free or complete. For digital products, please ensure your device supports the specified format (e.g., PDF, EPUB).
          </li>
          <li>
            <strong>Pricing and Payment:</strong>

            All prices are listed in [Currency] and include applicable taxes unless otherwise stated. We accept payments via credit/debit cards, UPI, net banking, and other supported methods. Orders are processed only after successful payment confirmation.
          </li>
          <li>
            <strong>Digital Book Delivery:</strong>

            Digital books are delivered instantly via download or email upon successful payment. These products are licensed for personal use only and may not be shared, resold, or redistributed.
          </li>
          <li>
            <strong>Physical Book Shipping:</strong>

            Orders for physical books are dispatched within [X] business days. Delivery timelines may vary based on location and courier services.
          </li>
          <li>
            <strong>Refunds and Cancellations:</strong>

            - Digital products: Non-refundable once accessed or downloaded.

            - Physical products: Refunds or exchanges are available for defective or incorrect items reported within [Y] days of receipt. Orders may be canceled prior to shipment.
          </li>
          <li>
            <strong>Account Responsibility:</strong>

            You are responsible for providing accurate information during checkout and for maintaining the confidentiality of your account credentials.
          </li>
          <li>
            <strong>Intellectual Property:</strong>

            All content, including books and related materials, is protected by copyright. Unauthorized reproduction, modification, or distribution is strictly prohibited.
          </li>
          <li>
            <strong>Limitation of Liability:</strong>

            BookHub is not liable for any direct, indirect, incidental, or consequential damages arising from the use of our products or services.
          </li>
          <li>
            <strong>Customer Support:</strong>

            For any inquiries or assistance, please contact our support team at <a href="mailto:bookhub@gmail.com" className="text-blue-600 hover:underline">bookhub@gmail.com</a>.
          </li>
        </ol>

        <p className="mt-6 text-gray-700 text-[15px] leading-relaxed">
          By placing an order with <strong>BookHub</strong>, you acknowledge that you have read, understood, and agreed to these terms and conditions.
        </p>
      </div>
    </div>
  );
};

export default TermsOfUse;
 