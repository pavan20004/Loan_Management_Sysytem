import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer-section">
      <div className="container">
        <div className="d-flex justify-content-center mb-4">
          <Link to="/" className="footer-logo">
            <img src="/img/logo.png" alt="Loans2Go Logo" />
          </Link>
        </div>
        <p>Your trusted partner in financial solutions. We provide tailored loan services to meet your specific needs with competitive rates and flexible repayment options.</p>
        <div className="copyright">
          Copyright &copy;{new Date().getFullYear()} All rights reserved | This template is made with <i className="fa fa-heart-o" aria-hidden="true"></i> by <a href="https://colorlib.com" target="_blank" rel="noopener noreferrer">Colorlib</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
