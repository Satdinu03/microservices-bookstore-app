import { Routes, Route } from "react-router-dom";
import { useLocation } from "react-router-dom";
import Navbar from "./components/Header/Navbar";
import Footer from "./components/Footer/Footer";
import LandingPage from "./components/Authenticate/LandingPage"
import UserAuth from "./components/Authenticate/UserAuth"
import AdminAuth from "./components/Authenticate/AdminAuth"
import ForgotPassword from "./components/Authenticate/ForgotPassword"
import Home from "./components/Home/Home";
import BookDetail from "./components/Book/BookDetail";
// import Cart from "./components/Book/Cart";
import AnimatedScroller from "./components/Review/AnimatedReviewScroll"

import "./App.css";
import BookCard from "./components/Book/BookCard";
import BookDisplay from "./components/BookPreview/BookDisplay";
import AdminBooks from "./components/Book/AdminBook";
import Cart from "./components/Cart/Cart";
import Buy from "./components/Buy/Buy";
import Order from "./components/Order/Order";
import Profile from "./components/Account/Profile";
import FilteredBooks from "./components/Book/FilteredBooks";
import WishList from "./components/Wishlist/WishList";
import Orders from "./components/Account/Orders";
import RequireAuth from "./components/Authenticate/RequireAuth";
import RequireAdmin from "./components/Authenticate/RequireAdmin";
import PortalLayout from "./components/Admin/PortalLayout";
import SellerManagement from "./components/Admin/SellerManagement";
import BookManagement from "./components/Admin/BookManagement";
import ReviewManagement from "./components/Admin/ReviewManagement";
import DatabaseSeeder from "./components/Admin/DatabaseSeeder";
import AdminOrders from "./components/Admin/AdminOrders";
// import AuthorManagement from "./components/Admin/AuthorManagement";
// import CategoryManagement from "./components/Admin/CategoryManagement";

function App() {
  const location = useLocation();
  const authPaths = ["/landing", "/user", "/admin", "/forgot"]; // Hide layout on these
  const hideLayout = authPaths.includes(location.pathname);
  
  return (
    <div>
      {!hideLayout && <Navbar />}
      <div className={!hideLayout ? "pt-24" : ""}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/user" element={<UserAuth />} />
          <Route path="/admin" element={<AdminAuth />} />
          <Route path="/forgot" element={<ForgotPassword />} />
          <Route path="/admin/portal" element={<RequireAdmin><PortalLayout/></RequireAdmin>}>
            <Route path="books" element={<BookManagement/>} />
            {/* <Route path="authors" element={<AuthorManagement/>} />
            <Route path="categories" element={<CategoryManagement/>} /> */}
            <Route path="reviews" element={<ReviewManagement/>} />
            <Route path="orders" element={<AdminOrders/>} />
          </Route>
          <Route path="/cart" element={<Cart/>} />
          <Route path="/buy" element={<RequireAuth><Buy/></RequireAuth>} />
          <Route path="/ordersummary" element={<RequireAuth><Order/></RequireAuth>} />
          <Route path="/scroll" element={<AnimatedScroller />} />
          <Route path="/books" element={<BookCard/>} />
          <Route path="/books/:filterType/:filterValue" element={<FilteredBooks />} />
          <Route path="/book/:id" element={<BookDisplay />} />
          <Route path="/abook" element={<AdminBooks />} />
          <Route path="/account/profile" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="/account/orders" element={<RequireAuth><Orders /></RequireAuth>} />
          <Route path="/wishlist" element={<WishList />} />
          <Route path="/seed-database" element={<DatabaseSeeder />} />
        </Routes>
      </div>
      {!hideLayout && <Footer />}
    </div>
  );
}

export default App;
