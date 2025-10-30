import React from "react";
import {
  FaFacebookF,
  FaLinkedinIn,
  FaPinterestP,
  FaYoutube,
  FaInstagram,
} from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-black mt-5 text-gray-300 pt-10 pb-6 px-6 md:px-20">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-10">
        {/* Company */}
        <div>
          <h3 className="text-white font-semibold mb-4">Company</h3>
          <ul className="space-y-2 text-sm">
            <li>About Us</li>
            <li>Career</li>
            <li>Blog</li>
            <li>YT Featured Video</li>
            <li>Contact Us</li>
          </ul>
        </div>

        {/* Policies */}
        <div>
          <h3 className="text-white font-semibold mb-4">Policies</h3>
          <ul className="space-y-2 text-sm">
            <li>Privacy Policies</li>
            <li>Terms of Use</li>
            <li>Secure Shopping</li>
            <li>Copyright Policy</li>
          </ul>
        </div>

        {/* Help */}
        <div>
          <h3 className="text-white font-semibold mb-4">Help</h3>
          <ul className="space-y-2 text-sm">
            <li>Payment</li>
            <li>Shipping</li>
            <li>Return</li>
            <li>FAQ</li>
          </ul>
        </div>

        {/* Misc */}
        <div>
          <h3 className="text-white font-semibold mb-4">Misc</h3>
          <ul className="space-y-2 text-sm">
            <li>Affiliate</li>
            <li>Sitemap</li>
          </ul>
        </div>

        {/* App & Social */}
        <div>
          <h3 className="text-white font-semibold mb-4">Download Our App</h3>
          <div className="mb-6">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
              alt="Google Play"
              className="w-32"
            />
          </div>
          <h3 className="text-white font-semibold mb-4">Follow Us</h3>
          <div className="flex gap-4 text-xl text-white">
            <FaFacebookF />
            {/* <FaXTwitter /> */}
            <FaLinkedinIn />
            <FaPinterestP />
            <FaYoutube />
            <FaInstagram />
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-gray-700 pt-4 text-center text-sm text-gray-400">
        © 2025 BookHub.com. All Rights Reserved.
      </div>
    </footer>
  );
};

export default Footer;
