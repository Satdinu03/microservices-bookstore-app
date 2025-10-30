import React from "react";
import banksImg from "../../assets/netbanking.png";

const BankLogoSection = () => {
    return (
        <>
            <div style={{ textAlign: "center", margin: "20px 0" }}>
                <img 
                    src={banksImg} 
                    alt="Bank Logos" 
                    style={{ maxWidth: "100%", height: "auto" }} 
                />
            </div>
        </>
    );
};

export default BankLogoSection;
