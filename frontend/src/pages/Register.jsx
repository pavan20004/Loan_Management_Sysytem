import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axiosConfig';
import './Auth.css';
export default function Register() {
  const location = useLocation();
  const prefill = location.state || {};
  
  let initialFirstName = '';
  let initialLastName = '';
  if (prefill.name) {
    const parts = prefill.name.trim().split(' ');
    initialFirstName = parts[0] || '';
    initialLastName = parts.slice(1).join(' ') || '';
  }

  const [formData, setFormData] = useState({
    username: '', 
    password: '', 
    firstName: initialFirstName, 
    lastName: initialLastName, 
    email: prefill.email || '', 
    phone: prefill.phone || ''
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    try {
      await api.post('/auth/register', formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data || 'Registration failed');
    }
  };

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

  return (
    <div className="auth-container">
      <div className="auth-sidebar" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' }}>
        {/* Decorative elements */}
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(244,63,0,0.2) 0%, rgba(0,0,0,0) 70%)', borderRadius: '50%', filter: 'blur(40px)', zIndex: 0 }}></div>
        <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(37,99,235,0.15) 0%, rgba(0,0,0,0) 70%)', borderRadius: '50%', filter: 'blur(40px)', zIndex: 0 }}></div>
        
        <div className="auth-sidebar-content" style={{ zIndex: 1, textAlign: 'left', padding: '0 60px' }}>
          <span className="badge-modern mb-4" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)' }}>
            Join the Family
          </span>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '800', color: '#ffffff', lineHeight: '1.2', marginBottom: '1.5rem' }}>
            Unlock Your <br/>
            <span className="gradient-text" style={{ background: 'linear-gradient(135deg, #f43f00, #ff7b00)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Potential.
            </span>
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#94a3b8', lineHeight: '1.6', marginBottom: '3rem' }}>
            Create your account today to experience a seamless, fast, and transparent loan application process.
          </p>

          <div className="animate-slide-up delay-1" style={{ position: 'relative', zIndex: 2, background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '30px', boxShadow: '0 25px 50px rgba(0,0,0,0.2)' }}>
            <div className="d-flex align-items-center mb-3">
              <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'linear-gradient(135deg, #f43f00, #ff7b00)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '15px', boxShadow: '0 10px 20px rgba(244,63,0,0.3)' }}>
                <i className="fa fa-rocket" style={{ color: '#fff', fontSize: '1.5rem' }}></i>
              </div>
              <div>
                <h4 style={{ margin: 0, color: '#fff', fontWeight: '600', fontSize: '1.2rem' }}>Quick & Easy</h4>
                <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Apply in minutes, approved fast</span>
              </div>
            </div>
            <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '20px 0' }}></div>
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center">
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '10px' }}>
                  <i className="fa fa-percent" style={{ color: '#10b981' }}></i>
                </div>
                <span style={{ color: '#cbd5e1', fontSize: '0.9rem', fontWeight: '500' }}>Low Rates</span>
              </div>
              <div className="d-flex align-items-center">
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '10px' }}>
                  <i className="fa fa-shield" style={{ color: '#3b82f6' }}></i>
                </div>
                <span style={{ color: '#cbd5e1', fontSize: '0.9rem', fontWeight: '500' }}>100% Safe</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="auth-main">
        <div className="auth-form-wrapper" style={{ maxWidth: '600px' }}>
          <div className="auth-header">
            <h2>Create an Account</h2>
            <p>Join us today! Please fill in your details.</p>
          </div>
          
          {error && <div className="alert alert-danger mb-4" style={{ borderRadius: '12px' }}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="auth-grid">
              <div className="auth-input-group">
                <label>First Name</label>
                <input type="text" name="firstName" required className="auth-input" placeholder="First Name" value={formData.firstName} onChange={handleChange} />
              </div>
              <div className="auth-input-group">
                <label>Last Name</label>
                <input type="text" name="lastName" required className="auth-input" placeholder="Last Name" value={formData.lastName} onChange={handleChange} />
              </div>
              <div className="auth-input-group">
                <label>Email Address</label>
                <input type="email" name="email" required className="auth-input" placeholder="Email Address" value={formData.email} onChange={handleChange} />
              </div>
              <div className="auth-input-group">
                <label>Phone Number</label>
                <input type="text" name="phone" required className="auth-input" placeholder="Phone Number" value={formData.phone} onChange={handleChange} />
              </div>
              <div className="auth-input-group" style={{ gridColumn: '1 / -1' }}>
                <label>Username</label>
                <input type="text" name="username" required className="auth-input" placeholder="Username" value={formData.username} onChange={handleChange} />
              </div>
              <div className="auth-input-group">
                <label>Password</label>
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  name="password" 
                  required 
                  className="auth-input"
                  placeholder="Password" 
                  value={formData.password}
                  onChange={handleChange} 
                />
                <span 
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <i className={showPassword ? "fa fa-eye-slash" : "fa fa-eye"}></i>
                </span>
              </div>
              <div className="auth-input-group">
                <label>Confirm Password</label>
                <input 
                  type={showConfirmPassword ? 'text' : 'password'} 
                  required 
                  className="auth-input"
                  placeholder="Confirm Password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)} 
                />
                <span 
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <i className={showConfirmPassword ? "fa fa-eye-slash" : "fa fa-eye"}></i>
                </span>
              </div>
            </div>

            <button type="submit" className="auth-btn">Create Account</button>
          </form>

          <div className="auth-footer">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="auth-link">
                Sign in
              </Link>
            </p>
            <Link to="/" className="back-link">
              <i className="fa fa-arrow-left"></i> Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
