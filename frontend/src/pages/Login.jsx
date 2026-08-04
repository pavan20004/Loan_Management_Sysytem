import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosConfig';
import './Auth.css';

export default function Login() {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', formData);
      sessionStorage.setItem('token', res.data.token);
      sessionStorage.setItem('username', res.data.username);
      sessionStorage.setItem('roles', JSON.stringify(res.data.roles));
      if (res.data.roles && res.data.roles.includes('ROLE_ADMIN')) {
        window.location.href = '/';
      } else {
        window.location.href = '/dashboard';
      }
    } catch (err) {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-sidebar" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' }}>
        {/* Decorative elements */}
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(244,63,0,0.2) 0%, rgba(0,0,0,0) 70%)', borderRadius: '50%', filter: 'blur(40px)', zIndex: 0 }}></div>
        <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(37,99,235,0.15) 0%, rgba(0,0,0,0) 70%)', borderRadius: '50%', filter: 'blur(40px)', zIndex: 0 }}></div>
        
        <div className="auth-sidebar-content" style={{ zIndex: 1, textAlign: 'left', padding: '0 60px' }}>
          <span className="badge-modern mb-4" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)' }}>
            Welcome Back
          </span>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '800', color: '#ffffff', lineHeight: '1.2', marginBottom: '1.5rem' }}>
            Manage Your <br/>
            <span className="gradient-text" style={{ background: 'linear-gradient(135deg, #f43f00, #ff7b00)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Finances.
            </span>
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#94a3b8', lineHeight: '1.6', marginBottom: '3rem' }}>
            Access your dashboard, manage your active loans, and explore new financial opportunities with ease.
          </p>

          <div className="animate-slide-up delay-1" style={{ position: 'relative', zIndex: 2, background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '30px', boxShadow: '0 25px 50px rgba(0,0,0,0.2)' }}>
            <div className="d-flex align-items-center mb-3">
              <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '15px', boxShadow: '0 10px 20px rgba(16,185,129,0.3)' }}>
                <i className="fa fa-shield" style={{ color: '#fff', fontSize: '1.5rem' }}></i>
              </div>
              <div>
                <h4 style={{ margin: 0, color: '#fff', fontWeight: '600', fontSize: '1.2rem' }}>Bank-Level Security</h4>
                <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Your data is encrypted and safe</span>
              </div>
            </div>
            <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '20px 0' }}></div>
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center">
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '10px' }}>
                  <i className="fa fa-clock-o" style={{ color: '#cbd5e1' }}></i>
                </div>
                <span style={{ color: '#cbd5e1', fontSize: '0.9rem', fontWeight: '500' }}>24/7 Access</span>
              </div>
              <div className="d-flex align-items-center">
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '10px' }}>
                  <i className="fa fa-bolt" style={{ color: '#f59e0b' }}></i>
                </div>
                <span style={{ color: '#cbd5e1', fontSize: '0.9rem', fontWeight: '500' }}>Instant Updates</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="auth-main">
        <div className="auth-form-wrapper">
          <div className="auth-header">
            <h2>Sign In</h2>
            <p>Welcome back! Please enter your details.</p>
          </div>
          
          {error && <div className="alert alert-danger mb-4" style={{ borderRadius: '12px' }}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="auth-input-group">
              <label>Username</label>
              <input
                type="text"
                required
                className="auth-input"
                placeholder="Enter your username"
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
              />
            </div>
            
            <div className="auth-input-group">
              <label>Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                className="auth-input"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
              <span 
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                <i className={showPassword ? "fa fa-eye-slash" : "fa fa-eye"}></i>
              </span>
            </div>

            <button type="submit" className="auth-btn">Sign In</button>
          </form>

          <div className="auth-footer">
            <p>
              Don't have an account?{' '}
              <Link to="/register" className="auth-link">
                Create an account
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
