import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, User as UserIcon } from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';
import api from '../api/axiosConfig';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const username = sessionStorage.getItem('username');
  const token = sessionStorage.getItem('token');
  const roles = JSON.parse(sessionStorage.getItem('roles') || '[]');
  const isAdmin = roles.includes('ROLE_ADMIN');

  const [categories, setCategories] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    if (token && !isAdmin) {
      api.get('/loan-categories').then(res => {
        setCategories(res.data);
      }).catch(err => console.error('Failed to load categories', err));
    }
  }, [token, isAdmin]);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    sessionStorage.clear();
    navigate('/login');
    setShowLogoutConfirm(false);
  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <>
      <header className="header-section">
        <Link to="/" className="site-logo">
          <img src="/img/logo.png" alt="Loans2Go Logo" />
        </Link>
        <nav className="header-nav">
          <ul className="main-menu">
            <li><Link to="/" className={isActive('/')}>Home</Link></li>
            {token ? (
              <>
                <li><Link to="/dashboard" className={isActive('/dashboard')}>Dashboard</Link></li>
                {isAdmin ? (
                  <>
                    <li><Link to="/loans" className={location.pathname === '/loans' ? 'active' : ''}>All Loans</Link></li>
                    <li><Link to="/admin/add-loan" className={location.pathname === '/admin/add-loan' ? 'active' : ''}>Add Loan</Link></li>
                    <li><Link to="/admin/add-category" className={location.pathname === '/admin/add-category' ? 'active' : ''}>Add Category</Link></li>
                  </>
                ) : (
                  <>
                    <li><Link to="/loans" className={location.pathname === '/loans' ? 'active' : ''}>My Loans</Link></li>
                    <li 
                      className="nav-item"
                      onMouseEnter={() => setDropdownOpen(true)}
                      onMouseLeave={() => setDropdownOpen(false)}
                      style={{ position: 'relative' }}
                    >
                      <Link to="/loans/apply" className={isActive('/loans/apply')} style={{ paddingRight: '15px' }}>
                        Apply Loan <i className="fa fa-angle-down" style={{ marginLeft: '5px' }}></i>
                      </Link>
                      {dropdownOpen && categories.length > 0 && (
                        <ul 
                          className="dropdown-menu show" 
                          style={{ 
                            position: 'absolute', 
                            top: '100%', 
                            left: 0, 
                            backgroundColor: '#ffffff',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            padding: '8px 0',
                            minWidth: '180px',
                            zIndex: 1000,
                            display: 'block',
                            margin: 0,
                            listStyle: 'none'
                          }} 
                        >
                          {categories.map(cat => (
                            <li key={cat.id} style={{ display: 'block', padding: 0, margin: 0 }}>
                              <Link 
                                to={`/loans/apply?categoryId=${cat.id}`} 
                                style={{ 
                                  display: 'block', 
                                  padding: '10px 20px', 
                                  color: '#475569', 
                                  textDecoration: 'none',
                                  fontWeight: '500',
                                  fontSize: '0.9rem',
                                  transition: 'color 0.2s ease'
                                }} 
                                onMouseOver={(e) => {
                                  e.target.style.color = '#f43f00';
                                }} 
                                onMouseOut={(e) => {
                                  e.target.style.color = '#475569';
                                }} 
                              >
                                {cat.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  </>
                )}
                <li><Link to="/profile" className={isActive('/profile')}>Profile</Link></li>
              </>
            ) : (
              <>
                <li><Link to="/login" className={isActive('/login')}>Login</Link></li>
                <li><Link to="/register" className={isActive('/register')}>Register</Link></li>
              </>
            )}
          </ul>
          <div className="header-right">
            {token ? (
              <div className="d-flex align-items-center">
                <NotificationDropdown />
                <span className="text-white mr-4"><i className="fa fa-user mr-2"></i>{username}</span>
                <button onClick={handleLogout} className="hr-btn" style={{ border: 'none', cursor: 'pointer' }}>
                  <i className="fa fa-sign-out mr-2"></i>Logout
                </button>
              </div>
            ) : (
              <>
                <a href="tel:+453326576742" className="hr-btn"><i className="flaticon-029-telephone-1"></i>Call us now! </a>
                <div className="hr-btn hr-btn-2">+45 332 65767 42</div>
              </>
            )}
          </div>
        </nav>
      </header>
      
      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          zIndex: 1100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }} onClick={cancelLogout}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            padding: '32px 24px',
            width: '320px',
            textAlign: 'center',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{
              fontSize: '24px',
              marginBottom: '24px',
              color: '#f43f00'
            }}>
              <i className="fa fa-exclamation-triangle"></i>
            </div>
            <h3 style={{
              marginBottom: '16px',
              color: '#1a202c',
              fontWeight: '600'
            }}>
              Confirm Logout
            </h3>
            <p style={{
              marginBottom: '24px',
              color: '#4a5568',
              lineHeight: '1.5'
            }}>
              Are you sure you want to logout?
            </p>
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '12px'
            }}>
              <button 
                onClick={cancelLogout}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  backgroundColor: '#edf2f7',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#4a5568',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#e2e8f0';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#edf2f7';
                }}
              >
                Cancel
              </button>
              <button 
                onClick={confirmLogout}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  backgroundColor: '#f43f00',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#d97706';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f43f00';
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

