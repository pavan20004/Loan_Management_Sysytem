import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosConfig';

export default function Home() {
  const isLoggedIn = !!sessionStorage.getItem('token');
  const roles = JSON.parse(sessionStorage.getItem('roles') || '[]');
  const isCustomer = isLoggedIn && roles.includes('ROLE_CUSTOMER');
  const isAdmin = isLoggedIn && roles.includes('ROLE_ADMIN');

  const [popularLoans, setPopularLoans] = useState([]);

  // Interactive Loan Calculator State
  const [calcAmount, setCalcAmount] = useState(100000);
  const [calcRate, setCalcRate] = useState(12);
  const [calcTenure, setCalcTenure] = useState(24);

  useEffect(() => {
    if (isCustomer) {
      api.get('/loan-products')
        .then(res => {
          setPopularLoans(res.data.slice(0, 3));
        })
        .catch(err => console.error('Failed to fetch popular loans', err));
    }
  }, [isCustomer]);

  const calculateCalculatorEMI = (p, annualRate, months) => {
    const r = (annualRate / 12) / 100;
    if (r === 0) return p / months;
    const emi = p * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
    return isNaN(emi) || !isFinite(emi) ? 0 : emi;
  };

  const calcedEmi = calculateCalculatorEMI(calcAmount, calcRate, calcTenure);
  const totalRepayment = calcedEmi * calcTenure;
  const totalInterest = totalRepayment - calcAmount;

  if (isAdmin) {
    return (
      <section className="hero-section-modern position-relative" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', overflow: 'hidden', paddingTop: '120px', paddingBottom: '60px' }}>
        {/* Decorative background elements */}
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(244,63,0,0.2) 0%, rgba(0,0,0,0) 70%)', borderRadius: '50%', filter: 'blur(40px)', zIndex: 0 }}></div>
        <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(37,99,235,0.15) 0%, rgba(0,0,0,0) 70%)', borderRadius: '50%', filter: 'blur(40px)', zIndex: 0 }}></div>
        
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="row align-items-center">
            
            <div className="col-lg-6 mb-5 mb-lg-0 animate-slide-up">
              <span className="badge-modern mb-3" style={{ background: 'rgba(244,63,0,0.1)', color: '#f43f00', border: '1px solid rgba(244,63,0,0.2)' }}>
                <i className="fa fa-shield mr-2"></i> Admin Portal
              </span>
              
              <h1 style={{ fontSize: '3.8rem', fontWeight: '800', color: '#ffffff', lineHeight: '1.1', marginBottom: '1.5rem', letterSpacing: '-1px' }}>
                Welcome to <br/>
                <span className="gradient-text" style={{ background: 'linear-gradient(135deg, #f43f00, #ff7b00)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  Control Center.
                </span>
              </h1>
              
              <p style={{ fontSize: '1.15rem', color: '#94a3b8', lineHeight: '1.6', marginBottom: '2.5rem', maxWidth: '90%' }}>
                Manage loan applications, view real-time analytics, and configure loan products seamlessly from your administrative dashboard.
              </p>
              
              <div className="d-flex flex-wrap gap-3">
                <Link to="/dashboard" className="btn-primary-modern" style={{ width: 'auto', background: 'linear-gradient(135deg, #f43f00, #ff7b00)', padding: '16px 36px', borderRadius: '50px', boxShadow: '0 10px 25px rgba(244,63,0,0.3)' }}>
                  View Analytics <i className="fa fa-line-chart ml-2"></i>
                </Link>
                <Link to="/loans" className="btn-secondary-modern" style={{ width: 'auto', background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '16px 36px', borderRadius: '50px', marginTop: 0, backdropFilter: 'blur(10px)' }}>
                  Manage Loans
                </Link>
              </div>
            </div>

            <div className="col-lg-6 d-none d-lg-block animate-fade-in delay-2">
              <div className="position-relative">
                <div style={{ position: 'relative', zIndex: 2, background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '40px', boxShadow: '0 25px 50px rgba(0,0,0,0.2)', transform: 'perspective(1000px) rotateY(-15deg) rotateX(5deg)' }}>
                  <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-secondary">
                    <div>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>System Status</span>
                      <h3 style={{ color: '#10b981', margin: 0, fontWeight: '700', fontSize: '1.8rem' }}>Operational</h3>
                    </div>
                    <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="fa fa-check" style={{ color: '#fff', fontSize: '1.2rem' }}></i>
                    </div>
                  </div>
                  
                  <div className="d-flex gap-3 mb-4">
                    <Link to="/admin/add-loan" style={{ flex: 1, background: 'rgba(255,255,255,0.05)', padding: '20px 15px', borderRadius: '12px', textDecoration: 'none', textAlign: 'center', transition: 'background 0.3s' }} className="hover-glass">
                      <i className="fa fa-plus-circle mb-2" style={{ fontSize: '24px', color: '#f43f00' }}></i>
                      <strong style={{ color: '#fff', fontSize: '1rem', display: 'block' }}>Add Product</strong>
                    </Link>
                    <Link to="/admin/add-category" style={{ flex: 1, background: 'rgba(255,255,255,0.05)', padding: '20px 15px', borderRadius: '12px', textDecoration: 'none', textAlign: 'center', transition: 'background 0.3s' }} className="hover-glass">
                      <i className="fa fa-tags mb-2" style={{ fontSize: '24px', color: '#f59e0b' }}></i>
                      <strong style={{ color: '#fff', fontSize: '1rem', display: 'block' }}>Categories</strong>
                    </Link>
                  </div>
                </div>
                
                <div style={{ position: 'absolute', top: '-30px', right: '40px', background: 'linear-gradient(135deg, #10b981, #059669)', width: '80px', height: '80px', borderRadius: '20px', zIndex: 1, opacity: 0.8, transform: 'rotate(15deg)', animation: 'float 5s infinite ease-in-out' }}></div>
                <div style={{ position: 'absolute', bottom: '-20px', left: '-20px', background: 'linear-gradient(135deg, #f43f00, #ff7b00)', width: '100px', height: '100px', borderRadius: '50%', zIndex: 1, opacity: 0.8, animation: 'float 7s infinite ease-in-out reverse' }}></div>
              </div>
            </div>
          </div>
        </div>
        <style>{`
          .hover-glass:hover {
            background: rgba(255,255,255,0.1) !important;
          }
        `}</style>
      </section>
    );
  }

  return (
    <>
      {/* Premium Modern Hero Section */}
      <section className="hero-section-modern position-relative" style={{ minHeight: '85vh', display: 'flex', alignItems: 'center', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', overflow: 'hidden', paddingTop: '120px', paddingBottom: '60px' }}>
        
        {/* Decorative background elements */}
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(244,63,0,0.2) 0%, rgba(0,0,0,0) 70%)', borderRadius: '50%', filter: 'blur(40px)', zIndex: 0 }}></div>
        <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(37,99,235,0.15) 0%, rgba(0,0,0,0) 70%)', borderRadius: '50%', filter: 'blur(40px)', zIndex: 0 }}></div>
        
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="row align-items-center">
            
            <div className="col-lg-6 mb-5 mb-lg-0 animate-slide-up">
              <span className="badge-modern mb-3" style={{ background: 'rgba(244,63,0,0.1)', color: '#f43f00', border: '1px solid rgba(244,63,0,0.2)' }}>
                <i className="fa fa-bolt mr-2"></i> Lightning Fast Approvals
              </span>
              
              <h1 style={{ fontSize: '3.8rem', fontWeight: '800', color: '#ffffff', lineHeight: '1.1', mb: '1.5rem', letterSpacing: '-1px' }}>
                Financial Freedom <br/>
                <span className="gradient-text" style={{ background: 'linear-gradient(135deg, #f43f00, #ff7b00)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  Made Simple.
                </span>
              </h1>
              
              <p style={{ fontSize: '1.15rem', color: '#94a3b8', lineHeight: '1.6', marginBottom: '2.5rem', maxWidth: '90%' }}>
                Welcome to Loans2Go. We provide transparent, fast, and flexible financial solutions tailored to your needs. Take control of your financial future today.
              </p>
              
              <div className="d-flex flex-wrap gap-3">
                {isLoggedIn ? (
                  <Link to="/dashboard" className="btn-primary-modern" style={{ width: 'auto', background: 'linear-gradient(135deg, #f43f00, #ff7b00)', padding: '16px 36px', borderRadius: '50px', boxShadow: '0 10px 25px rgba(244,63,0,0.3)' }}>
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link to="/register" className="btn-primary-modern mr-3 mb-3" style={{ width: 'auto', background: 'linear-gradient(135deg, #f43f00, #ff7b00)', padding: '16px 36px', borderRadius: '50px', boxShadow: '0 10px 25px rgba(244,63,0,0.3)' }}>
                      Get Started Now <i className="fa fa-arrow-right ml-2"></i>
                    </Link>
                    <Link to="/login" className="btn-secondary-modern mb-3" style={{ width: 'auto', background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '16px 36px', borderRadius: '50px', marginTop: 0, backdropFilter: 'blur(10px)' }}>
                      Sign In
                    </Link>
                  </>
                )}
              </div>
              
              <div className="hero-features mt-5" style={{ color: '#cbd5e1' }}>
                <span><i className="fa fa-check-circle" style={{ color: '#10b981' }}></i> No Hidden Fees</span>
                <span><i className="fa fa-check-circle" style={{ color: '#10b981' }}></i> 100% Online</span>
                <span><i className="fa fa-check-circle" style={{ color: '#10b981' }}></i> Bank-level Security</span>
              </div>
            </div>

            <div className="col-lg-6 d-none d-lg-block animate-fade-in delay-2">
              <div className="position-relative">
                {/* Abstract Glass Card representing a credit card or dashboard */}
                <div style={{ position: 'relative', zIndex: 2, background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '40px', boxShadow: '0 25px 50px rgba(0,0,0,0.2)', transform: 'perspective(1000px) rotateY(-15deg) rotateX(5deg)' }}>
                  <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-secondary">
                    <div>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Available Credit</span>
                      <h3 style={{ color: '#fff', margin: 0, fontWeight: '700', fontSize: '2rem' }}>₹15,00,000</h3>
                    </div>
                    <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'linear-gradient(135deg, #f43f00, #ff7b00)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="fa fa-rupee" style={{ color: '#fff', fontSize: '1.2rem' }}></i>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <div className="d-flex justify-content-between mb-2">
                      <span style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>Recent Loan Approval</span>
                      <span style={{ color: '#10b981', fontSize: '0.9rem', fontWeight: '600' }}>Approved</span>
                    </div>
                    <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: '100%', height: '100%', background: '#10b981', borderRadius: '4px' }}></div>
                    </div>
                  </div>
                  
                  <div className="d-flex gap-3">
                    <div style={{ flex: 1, background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '12px' }}>
                      <span style={{ color: '#94a3b8', fontSize: '0.8rem', display: 'block', marginBottom: '5px' }}>Interest Rate</span>
                      <strong style={{ color: '#fff', fontSize: '1.1rem' }}>From 10%</strong>
                    </div>
                    <div style={{ flex: 1, background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '12px' }}>
                      <span style={{ color: '#94a3b8', fontSize: '0.8rem', display: 'block', marginBottom: '5px' }}>Disbursal Time</span>
                      <strong style={{ color: '#fff', fontSize: '1.1rem' }}>10 Mins</strong>
                    </div>
                  </div>
                </div>
                
                {/* Floating elements behind card */}
                <div style={{ position: 'absolute', top: '-30px', right: '40px', background: 'linear-gradient(135deg, #2563eb, #3b82f6)', width: '80px', height: '80px', borderRadius: '20px', zIndex: 1, opacity: 0.8, transform: 'rotate(15deg)', animation: 'float 5s infinite ease-in-out' }}></div>
                <div style={{ position: 'absolute', bottom: '-20px', left: '-20px', background: 'linear-gradient(135deg, #f43f00, #ff7b00)', width: '100px', height: '100px', borderRadius: '50%', zIndex: 1, opacity: 0.8, animation: 'float 7s infinite ease-in-out reverse' }}></div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section bg-white py-5 shadow-sm border-bottom">
        <div className="container">
          <div className="row text-center">
            <div className="col-md-3 col-sm-6 mb-4 mb-md-0">
              <h3 style={{ color: 'var(--primary)', fontWeight: '800', fontSize: '2.5rem' }}>₹250Cr+</h3>
              <p className="text-muted mb-0 font-weight-bold">Loans Disbursed</p>
            </div>
            <div className="col-md-3 col-sm-6 mb-4 mb-md-0">
              <h3 style={{ color: 'var(--text-main)', fontWeight: '800', fontSize: '2.5rem' }}>99.2%</h3>
              <p className="text-muted mb-0 font-weight-bold">Approval Rate</p>
            </div>
            <div className="col-md-3 col-sm-6 mb-4 col-xs-6">
              <h3 style={{ color: 'var(--primary)', fontWeight: '800', fontSize: '2.5rem' }}>50K+</h3>
              <p className="text-muted mb-0 font-weight-bold">Happy Customers</p>
            </div>
            <div className="col-md-3 col-sm-6 col-xs-6">
              <h3 style={{ color: 'var(--text-main)', fontWeight: '800', fontSize: '2.5rem' }}>10 Mins</h3>
              <p className="text-muted mb-0 font-weight-bold">Fast Disbursal</p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Loans Section */}
      {isCustomer && popularLoans.length > 0 && (
        <section className="popular-loans-section spad" style={{ backgroundColor: 'var(--background)' }}>
          <div className="container">
            <div className="text-center mb-5 pb-4">
              <h2>Popular Loans</h2>
              <p className="mt-2 text-muted">Explore our most requested loan products with flexible terms and low interest rates.</p>
            </div>
            <div className="row">
              {popularLoans.map((loan) => (
                <div key={loan.id} className="col-lg-4 col-md-6 mb-4 animate-slide-up delay-1">
                  <div className="icon-box-item hover-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '380px' }}>
                    <div className="ib-icon">
                      <i className={loan.iconClass || 'flaticon-004-assistance'}></i>
                    </div>
                    <div className="ib-text" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <span className="badge badge-secondary mb-2 align-self-start" style={{ backgroundColor: 'var(--border)', color: 'var(--text-main)', fontSize: '0.8rem', padding: '6px 12px', borderRadius: '30px' }}>
                        {loan.category?.name || 'Loan Option'}
                      </span>
                      <h4 className="mt-2" style={{ fontWeight: '700' }}>{loan.name}</h4>
                      <p className="mt-2 text-muted" style={{ fontSize: '0.9rem', flexGrow: 1 }}>{loan.description}</p>
                      
                      <div className="loan-details mt-4 mb-4 border-top pt-3">
                        <div className="row">
                          <div className="col-6">
                            <span className="text-muted d-block" style={{ fontSize: '0.8rem' }}>Amount Limit</span>
                            <strong style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>₹{loan.loanAmount.toLocaleString()}</strong>
                          </div>
                          <div className="col-6">
                            <span className="text-muted d-block" style={{ fontSize: '0.8rem' }}>Interest Rate</span>
                            <strong style={{ fontSize: '1.1rem', color: 'var(--primary)' }}>{loan.baseInterestRate}% p.a.</strong>
                          </div>
                        </div>
                        <div className="row mt-2">
                          <div className="col-12">
                            <span className="text-muted d-block" style={{ fontSize: '0.8rem' }}>Tenure</span>
                            <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{loan.termMonths} Months</strong>
                          </div>
                        </div>
                      </div>

                      <Link to={`/loans/apply?categoryId=${loan.category?.id}&productId=${loan.id}`} className="site-btn w-100 text-center" style={{ padding: '12px 20px', fontSize: '0.9rem', borderRadius: '30px' }}>
                        Apply Now
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Interactive Loan Calculator Section */}
      <section className="calculator-section spad" style={{ backgroundColor: '#fff' }}>
        <div className="container">
          <div className="text-center mb-5 pb-2">
            <h2>Estimate Your Monthly Payments</h2>
            <p className="mt-2 text-muted">Use our interactive calculator to see how affordable our loans can be.</p>
          </div>
          <div className="row align-items-center">
            {/* Sliders Column */}
            <div className="col-lg-6 mb-5 mb-lg-0 pr-lg-5">
              <div className="calculator-controls p-4 glass-panel" style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', background: '#fcfdfe' }}>
                <div className="mb-4">
                  <div className="d-flex justify-content-between mb-2">
                    <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>Loan Amount</span>
                    <strong style={{ color: 'var(--primary)', fontSize: '1.2rem' }}>₹{calcAmount.toLocaleString()}</strong>
                  </div>
                  <input
                    type="range"
                    min="10000"
                    max="1500000"
                    step="5000"
                    value={calcAmount}
                    onChange={(e) => setCalcAmount(Number(e.target.value))}
                    className="modern-slider"
                  />
                  <div className="d-flex justify-content-between text-muted" style={{ fontSize: '0.8rem' }}>
                    <span>₹10,000</span>
                    <span>₹15 Lakhs</span>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="d-flex justify-content-between mb-2">
                    <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>Tenure (Months)</span>
                    <strong style={{ color: 'var(--primary)', fontSize: '1.2rem' }}>{calcTenure} Months</strong>
                  </div>
                  <input
                    type="range"
                    min="3"
                    max="60"
                    step="1"
                    value={calcTenure}
                    onChange={(e) => setCalcTenure(Number(e.target.value))}
                    className="modern-slider"
                  />
                  <div className="d-flex justify-content-between text-muted" style={{ fontSize: '0.8rem' }}>
                    <span>3 Months</span>
                    <span>60 Months</span>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="d-flex justify-content-between mb-2">
                    <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>Interest Rate (% p.a.)</span>
                    <strong style={{ color: 'var(--primary)', fontSize: '1.2rem' }}>{calcRate}%</strong>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="25"
                    step="0.5"
                    value={calcRate}
                    onChange={(e) => setCalcRate(Number(e.target.value))}
                    className="modern-slider"
                  />
                  <div className="d-flex justify-content-between text-muted" style={{ fontSize: '0.8rem' }}>
                    <span>5% p.a.</span>
                    <span>25% p.a.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Calculations Breakdown Column */}
            <div className="col-lg-6">
              <div className="p-5" style={{ background: 'linear-gradient(135deg, #22242b 0%, #31333b 100%)', borderRadius: 'var(--radius-lg)', color: '#fff', boxShadow: 'var(--shadow-lg)' }}>
                <h4 className="text-white mb-4" style={{ fontWeight: '700' }}>Your Payment Breakdown</h4>
                
                <div className="d-flex justify-content-between py-3 border-bottom border-secondary">
                  <span className="text-white-50">Estimated EMI</span>
                  <span className="h3 mb-0 text-white" style={{ fontWeight: '700' }}>₹{Math.round(calcedEmi).toLocaleString()} /mo</span>
                </div>

                <div className="d-flex justify-content-between py-3 border-bottom border-secondary">
                  <span className="text-white-50">Principal Amount</span>
                  <span className="text-white" style={{ fontWeight: '600' }}>₹{calcAmount.toLocaleString()}</span>
                </div>

                <div className="d-flex justify-content-between py-3 border-bottom border-secondary">
                  <span className="text-white-50">Total Interest Payable</span>
                  <span className="text-white" style={{ fontWeight: '600' }}>₹{Math.round(totalInterest).toLocaleString()}</span>
                </div>

                <div className="d-flex justify-content-between py-3 mb-4">
                  <span className="text-white-50">Total Repayment Amount</span>
                  <span className="text-white" style={{ fontWeight: '700', fontSize: '1.2rem' }}>₹{Math.round(totalRepayment).toLocaleString()}</span>
                </div>

                <div className="text-center pt-2">
                  {isLoggedIn ? (
                    <Link to={`/loans/apply?customAmount=${calcAmount}&customInterest=${calcRate}&customTenure=${calcTenure}`} className="site-btn sb-big w-100" style={{ background: 'var(--primary)', border: 'none' }}>
                      Apply For a Loan Now
                    </Link>
                  ) : (
                    <Link to="/register" className="site-btn sb-big w-100" style={{ background: 'var(--primary)', border: 'none' }}>
                      Register to Apply
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Why Section */}
      {!isLoggedIn && (
        <section className="why-section spad">
        <div className="container">
          <div className="text-center mb-5 pb-4">
            <h2>Why Choose us?</h2>
          </div>
          <div className="row">
            <div className="col-md-4">
              <div className="icon-box-item">
                <div className="ib-icon">
                  <i className="flaticon-012-24-hours"></i>
                </div>
                <div className="ib-text">
                  <h5>Fast Approval!</h5>
                  <p>Our streamlined process ensures you get decisions quickly so you can access your funds when you need them most.</p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="icon-box-item">
                <div className="ib-icon">
                  <i className="flaticon-036-customer-service"></i>
                </div>
                <div className="ib-text">
                  <h5>Helpful Staff</h5>
                  <p>Our dedicated support team is here to assist you through every step of the loan application and repayment process.</p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="icon-box-item">
                <div className="ib-icon">
                  <i className="flaticon-039-info"></i>
                </div>
                <div className="ib-text">
                  <h5>Transparent Terms</h5>
                  <p>No hidden fees or surprises. We believe in complete transparency about rates and repayment schedules.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="text-center pt-3">
            <Link to="/register" className="site-btn sb-big">Get Started Now!</Link>
          </div>
        </div>
      </section>
      )}

      {/* CTA Section */}
      {!isLoggedIn && (
        <section className="cta-section set-bg" style={{ backgroundImage: 'url(/img/cta-bg.jpg)' }}>
        <div className="container">
          <h2>Already have a <strong>L2Go</strong> Bank Loan?</h2>
          <h5>If you're thinking about borrowing more, we're here to help.</h5>
          <Link to="/login" className="site-btn sb-dark sb-big">Log in to your account</Link>
        </div>
      </section>
      )}
    </>
  );
}
