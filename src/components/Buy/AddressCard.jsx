import React from 'react';

const AddressCard = ({ setFormData, userInfo, addressInfo }) => {

  const handleDeliverClick = () => {
    if (userInfo && addressInfo) {
      setFormData(prev => ({
        ...prev,
        customerAddress: addressInfo.address || '',
        selectedCity: addressInfo.city || '',
        selectedState: addressInfo.state || '',
        customerZipCode: addressInfo.postalCode || '',
        customerLandmark: addressInfo.landmark || '',
        customerCountry: addressInfo.country || 'India'
      }));
    }
  };

  return (
    <div className="p-4 w-full">
      <table className="table-auto border p-3 w-full text-sm mb-4">
        <tbody>
          <tr className="border border-gray-300">
            <td className="bg-amber-200 font-semibold p-2">Default Address</td>
          </tr>
          <tr className="border border-gray-300">
            <td className="p-2">
              {userInfo && addressInfo ? (
                <>
                  
                  {addressInfo.address}<br />
                  {addressInfo.city}{addressInfo.city && ', '}{addressInfo.state} - {addressInfo.postalCode}<br />
                 
                </>
              ) : (
                <span className="text-gray-600">Loading address data...</span>
              )}
            </td>
          </tr>
        </tbody>
      </table>

      <button
        type="button"
        onClick={handleDeliverClick}
        disabled={!addressInfo}
        className={`w-full px-6 py-3 font-semibold rounded ${addressInfo ? 'bg-yellow-400 hover:bg-yellow-500 text-black' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
      >
        Use Default Address
      </button>
    </div>
  );
};

export default AddressCard;
