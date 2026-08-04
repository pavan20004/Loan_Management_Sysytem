import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import LoanApply from './pages/LoanApply';
import LoanList from './pages/LoanList';
import RepaymentSchedule from './pages/RepaymentSchedule';
import AddLoanProduct from './pages/AddLoanProduct';
import AddCategory from './pages/AddCategory';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

function PrivateRoute({ children }) {
  const token = sessionStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
}

function AppContent() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className="page-wrapper">
      {!isAuthPage && <Navbar />}
      <main className="main-content">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Home />} />

          {/* Protected Routes */}
          <Route
            path="/*"
            element={
              <PrivateRoute>
                <Routes>
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/loans" element={<LoanList />} />
                  <Route path="/loans/apply" element={<LoanApply />} />
                  <Route path="/loans/:id/repayments" element={<RepaymentSchedule />} />
                  <Route path="/admin/add-loan" element={<AddLoanProduct />} />
                  <Route path="/admin/add-category" element={<AddCategory />} />
                </Routes>
              </PrivateRoute>
            }
          />
        </Routes>
      </main>
      {!isAuthPage && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
