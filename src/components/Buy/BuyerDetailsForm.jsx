import React from 'react';

const BuyerDetailsForm = ({ formData, setFormData }) => {
  const stateCityData = {
    TamilNadu: ['Chennai', 'Coimbatore', 'Madurai', 'Trichy', 'Salem'],
    AndhraPradesh: ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore'],
    Kerala: ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur'],
    Telangana: ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar'],
    Karnataka: ['Bangalore', 'Mysore', 'Mangalore', 'Hubli'],
    Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik'],
  };

  const handleForm = (e) => {
    try {
      const { name, value } = e.target;
      setFormData((prevData) => ({
        ...prevData,
        [name]: value || '',
      }));
    } catch (error) {
      console.error('Error in handleForm:', error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-1 bg-white rounded-md">
      <h2 className="text-3xl font-semibold mb-6 ml-35 text-gray-800">Buyer Details</h2>
      <form className="space-y-2">
        {/* Full Name */}
        <div className="flex items-center gap-6">
          <label className="w-56 text-sm font-small text-gray-700">Full Name</label>
          <input
            type="text"
            name="customerName"
            value={formData.customerName || ''}
            onChange={handleForm}
            className="w-56 border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Email */}
        <div className="flex items-center gap-6">
          <label className="w-56 text-sm font-small text-gray-700">Email</label>
          <input
            type="text"
            name="customerEmail"
            value={formData.customerEmail || ''}
            onChange={handleForm}
            className="flex-1 border border-gray-300 rounded-md p-2"
          />
        </div>

        {/* Mobile No */}
        <div className="flex items-center gap-6">
          <label className="w-56 text-sm font-small text-gray-700">Mobile No</label>
          <input
            type="number"
            name="customerMobileNo"
            value={formData.customerMobileNo || ''}
            onChange={handleForm}
            className="flex-1 border border-gray-300 rounded-md p-2"
          />
        </div>

        {/* Street Address */}
        <div className="flex items-start gap-6">
          <label className="w-56 text-sm font-small text-gray-700 pt-2">Street Address</label>
          <textarea
            name="customerAddress"
            rows={4}
            placeholder="Type your Address"
            value={formData.customerAddress || ''}
            onChange={handleForm}
            className="flex-1 border border-gray-300 rounded-md p-2"
          ></textarea>
        </div>



        {/* Landmark */}
        <div className="flex items-center gap-6">
          <label className="w-56 text-sm font-small text-gray-700">Landmark</label>
          <input
            type="text"
            name="customerLandmark"
            placeholder="Enter landmark"
            value={formData.customerLandmark}
            onChange={handleForm}
            className="flex-1 border border-gray-300 rounded-md p-2"
          />
        </div>

        {/* State */}
        <div className="flex items-center gap-6">
          <label className="w-56 text-sm font-small text-gray-700">State</label>
          <input
            type="text"
            name="selectedState"
            value={formData.selectedState || ''}
            onChange={handleForm}
            placeholder="Enter state"
            className="flex-1 border border-gray-300 rounded-md p-2"
          />
        </div>

        {/* City */}
        <div className="flex items-center gap-6">
          <label className="w-56 text-sm font-small text-gray-700">City</label>
          <input
            type="text"
            name="selectedCity"
            value={formData.selectedCity || ''}
            onChange={handleForm}
            placeholder="Enter city"
            className="flex-1 border border-gray-300 rounded-md p-2"
          />
        </div>

        {/* Zip Code */}
        <div className="flex items-center gap-6">
          <label className="w-56 text-sm font-small text-gray-700">Postal/Zip Code</label>
          <input
            type="text"
            name="customerZipCode"
            value={formData.customerZipCode}
            onChange={handleForm}
            className="flex-1 border border-gray-300 rounded-md p-2"
          />
        </div>

        {/* Country */}
        <div className="flex items-center gap-6">
          <label className="w-56 text-sm font-small text-gray-700">Country</label>
          <input
            type="text"
            name="customerCountry"
            value={formData.customerCountry}
            readOnly
            className="flex-1 border border-gray-300 rounded-md p-2 bg-gray-100"
          />
        </div>
      </form>
    </div>
  );
};

export default BuyerDetailsForm;
