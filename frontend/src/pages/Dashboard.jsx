import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosConfig';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#f43f00'];

export default function Dashboard() {
  const roles = JSON.parse(sessionStorage.getItem('roles') || '[]');
  const isAdmin = roles.includes('ROLE_ADMIN');
  const [stats, setStats] = useState({ total: 0, approved: 0, pending: 0, totalAmount: 0 });
  const [recentLoans, setRecentLoans] = useState([]);
  const [adminStats, setAdminStats] = useState(null);
  const [upcomingEmi, setUpcomingEmi] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        if (isAdmin) {
          const res = await api.get('/analytics/dashboard');
          setAdminStats(res.data);
        } else {
          const res = await api.get('/loans/my-loans');
          const loans = res.data;
          
          let totalAmount = 0;
          loans.forEach(l => {
            if (l.status === 'APPROVED' || l.status === 'ACTIVE' || l.status === 'DISBURSED' || l.status === 'CLOSED') {
              totalAmount += l.amount;
            }
          });

          setStats({
            total: loans.length,
            approved: loans.filter(l => l.status === 'APPROVED' || l.status === 'ACTIVE' || l.status === 'DISBURSED').length,
            pending: loans.filter(l => l.status === 'PENDING').length,
            totalAmount: totalAmount
          });
          
          // Sort by newest first and grab top 5
          setRecentLoans([...loans].sort((a, b) => b.id - a.id).slice(0, 5));

          // Fetch upcoming EMI
          let upcomingEmiData = null;
          try {
            const activeLoans = loans.filter(l => l.status === 'APPROVED' || l.status === 'ACTIVE' || l.status === 'DISBURSED');
            if (activeLoans.length > 0) {
                const schedulesPromises = activeLoans.map(l => api.get(`/repayments/loan/${l.id}`).catch(() => null));
                const schedulesResponses = await Promise.all(schedulesPromises);
                
                let allPendingSchedules = [];
                schedulesResponses.forEach((resp, index) => {
                    if (resp && resp.data) {
                        const pending = resp.data.filter(s => s.status === 'PENDING').map(s => ({...s, loanId: activeLoans[index].id}));
                        allPendingSchedules = [...allPendingSchedules, ...pending];
                    }
                });
                
                if (allPendingSchedules.length > 0) {
                    allPendingSchedules.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
                    upcomingEmiData = allPendingSchedules[0];
                }
            }
          } catch(e) { console.error("Error fetching EMI", e); }
          setUpcomingEmi(upcomingEmiData);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [isAdmin]);

  if (loading) {
    return (
      <section className="elements-section spad text-center" style={{ backgroundColor: '#f4f7f6', minHeight: '80vh' }}>
        <div className="container" style={{ paddingTop: '100px' }}>
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem', color: '#f43f00' }}>
            <span className="sr-only">Loading...</span>
          </div>
          <h4 className="mt-3 text-muted">Loading dashboard...</h4>
        </div>
      </section>
    );
  }

  const statCardStyle = {
    padding: '30px 20px',
    borderRadius: '16px',
    backgroundColor: '#ffffff',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.03)',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    height: '100%',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    cursor: 'default'
  };

  if (isAdmin && adminStats) {
    const pieData = [
      { name: 'Active', value: adminStats.totalActiveLoans },
      { name: 'Pending', value: adminStats.totalPendingLoans },
      { name: 'Overdue', value: adminStats.totalOverdueLoans },
    ];
    
    const barData = [
      { name: 'Financials', Disbursed: adminStats.totalDisbursed || 0, Collected: adminStats.totalCollected || 0 }
    ];

    return (
      <section className="elements-section spad" style={{ backgroundColor: '#f4f7f6', minHeight: '100vh', paddingTop: '150px', paddingBottom: '80px' }}>
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-5">
            <div>
              <h2 style={{ fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px', marginBottom: '8px' }}>Admin Analytics</h2>
              <p style={{ color: '#64748b', fontSize: '1.1rem', margin: 0 }}>Real-time insights into platform performance and financials.</p>
            </div>
            <Link to="/loans" className="btn-primary-modern" style={{ borderRadius: '10px', padding: '12px 24px', fontWeight: '600', background: 'linear-gradient(135deg, #f43f00, #ff7b00)', color: '#fff', textDecoration: 'none', boxShadow: '0 4px 14px rgba(244,63,0,0.3)' }}>
              Manage Loans
            </Link>
          </div>

          <div className="row mb-5">
            <div className="col-lg-4 mb-4">
              <div style={statCardStyle} className="stat-card">
                <div style={{ width: '60px', height: '60px', borderRadius: '14px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '16px' }}>
                  <i className="fa fa-briefcase" style={{ fontSize: '24px', color: '#3b82f6', margin: 0 }}></i>
                </div>
                <div>
                  <p style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Active Loans</p>
                  <h3 style={{ fontSize: '28px', fontWeight: '800', color: '#0f172a', margin: 0 }}>{adminStats.totalActiveLoans}</h3>
                </div>
              </div>
            </div>
            
            <div className="col-lg-4 mb-4">
              <div style={statCardStyle} className="stat-card">
                <div style={{ width: '60px', height: '60px', borderRadius: '14px', backgroundColor: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '16px' }}>
                  <i className="fa fa-arrow-up" style={{ fontSize: '24px', color: '#10b981', margin: 0 }}></i>
                </div>
                <div>
                  <p style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Disbursed</p>
                  <h3 style={{ fontSize: '28px', fontWeight: '800', color: '#0f172a', margin: 0 }}>₹{adminStats.totalDisbursed?.toLocaleString() || 0}</h3>
                </div>
              </div>
            </div>

            <div className="col-lg-4 mb-4">
              <div style={statCardStyle} className="stat-card">
                <div style={{ width: '60px', height: '60px', borderRadius: '14px', backgroundColor: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '16px' }}>
                  <i className="fa fa-refresh" style={{ fontSize: '24px', color: '#8b5cf6', margin: 0 }}></i>
                </div>
                <div>
                  <p style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Collected</p>
                  <h3 style={{ fontSize: '28px', fontWeight: '800', color: '#0f172a', margin: 0 }}>₹{adminStats.totalCollected?.toLocaleString() || 0}</h3>
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-lg-6 mb-5">
              <div style={{ backgroundColor: '#ffffff', borderRadius: '20px', padding: '30px', boxShadow: '0 12px 35px rgba(0, 0, 0, 0.04)', height: '100%' }}>
                <h4 style={{ fontWeight: '700', color: '#1e293b', marginBottom: '25px' }}>Portfolio Distribution</h4>
                <div style={{ height: '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={100}
                        innerRadius={60}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={['#3b82f6', '#f59e0b', '#ef4444'][index % 3]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="col-lg-6 mb-5">
              <div style={{ backgroundColor: '#ffffff', borderRadius: '20px', padding: '30px', boxShadow: '0 12px 35px rgba(0, 0, 0, 0.04)', height: '100%' }}>
                <h4 style={{ fontWeight: '700', color: '#1e293b', marginBottom: '25px' }}>Financials Overview</h4>
                <div style={{ height: '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={barData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                      barSize={40}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₹${value/1000}k`} />
                      <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }} />
                      <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                      <Bar dataKey="Disbursed" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Collected" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
          
          <style>{`
            .stat-card:hover {
              transform: translateY(-5px);
              box-shadow: 0 15px 35px rgba(0,0,0,0.06) !important;
            }
          `}</style>
        </div>
      </section>
    );
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPROVED':
      case 'ACTIVE':
      case 'DISBURSED':
        return <span style={{ backgroundColor: '#d1fae5', color: '#059669', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700' }}>ACTIVE</span>;
      case 'PENDING':
        return <span style={{ backgroundColor: '#fef3c7', color: '#d97706', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700' }}>PENDING</span>;
      case 'REJECTED':
        return <span style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700' }}>REJECTED</span>;
      case 'CLOSED':
        return <span style={{ backgroundColor: '#e2e8f0', color: '#475569', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700' }}>CLOSED</span>;
      default:
        return <span className="badge badge-secondary">{status}</span>;
    }
  };

  return (
    <section className="elements-section spad" style={{ backgroundColor: '#f4f7f6', minHeight: '100vh', paddingTop: '150px', paddingBottom: '80px' }}>
      <div className="container">
        
        {/* Upcoming EMI Reminder */}
        {upcomingEmi && (
          <div className="alert mb-5 animate-slide-up" style={{ backgroundColor: '#fff3cd', color: '#856404', borderColor: '#ffeeba', borderRadius: '16px', padding: '20px 24px', display: 'flex', alignItems: 'center', boxShadow: '0 10px 25px rgba(212, 175, 55, 0.15)', border: 'none' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#ffeeba', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '20px', flexShrink: 0 }}>
              <i className="fa fa-bell" style={{ color: '#856404', fontSize: '20px' }}></i>
            </div>
            <div style={{ flexGrow: 1 }}>
              <h5 style={{ margin: '0 0 4px 0', fontWeight: '800', fontSize: '1.1rem', color: '#664d03' }}>Upcoming EMI Reminder</h5>
              <p style={{ margin: 0, fontSize: '0.95rem' }}>You have an EMI of <strong style={{ fontSize: '1.05rem' }}>₹{upcomingEmi.amountDue?.toLocaleString()}</strong> due on <strong style={{ fontSize: '1.05rem' }}>{new Date(upcomingEmi.dueDate).toLocaleDateString()}</strong> for Loan #{upcomingEmi.loanId}.</p>
            </div>
            <Link to={`/loans/${upcomingEmi.loanId}/repayments`} className="btn" style={{ backgroundColor: '#856404', color: '#fff', fontWeight: '700', borderRadius: '10px', padding: '10px 20px', boxShadow: '0 4px 10px rgba(133, 100, 4, 0.2)', transition: 'transform 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              Pay Now
            </Link>
          </div>
        )}

        {/* Welcome Header */}
        <div className="d-flex justify-content-between align-items-end mb-5">
          <div>
            <h2 style={{ fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px', marginBottom: '8px' }}>Dashboard Overview</h2>
            <p style={{ color: '#64748b', fontSize: '1.1rem', margin: 0 }}>Track your loans, upcoming payments, and recent activity.</p>
          </div>
          <Link to="/apply" className="site-btn" style={{ borderRadius: '10px', padding: '12px 24px', fontWeight: '600', boxShadow: '0 4px 14px rgba(244, 63, 0, 0.3)' }}>
            <i className="fa fa-plus mr-2"></i> New Loan
          </Link>
        </div>

        {/* Top Stat Cards */}
        <div className="row mb-5">
          <div className="col-lg-3 col-md-6 mb-4">
            <div style={statCardStyle} className="stat-card">
              <div style={{ width: '60px', height: '60px', borderRadius: '14px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '16px' }}>
                <i className="flaticon-004-assistance" style={{ fontSize: '28px', color: '#3b82f6', margin: 0 }}></i>
              </div>
              <div>
                <p style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Apps</p>
                <h3 style={{ fontSize: '28px', fontWeight: '800', color: '#0f172a', margin: 0 }}>{stats.total}</h3>
              </div>
            </div>
          </div>
          
          <div className="col-lg-3 col-md-6 mb-4">
            <div style={statCardStyle} className="stat-card">
              <div style={{ width: '60px', height: '60px', borderRadius: '14px', backgroundColor: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '16px' }}>
                <i className="flaticon-003-like" style={{ fontSize: '28px', color: '#10b981', margin: 0 }}></i>
              </div>
              <div>
                <p style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Active Loans</p>
                <h3 style={{ fontSize: '28px', fontWeight: '800', color: '#0f172a', margin: 0 }}>{stats.approved}</h3>
              </div>
            </div>
          </div>

          <div className="col-lg-3 col-md-6 mb-4">
            <div style={statCardStyle} className="stat-card">
              <div style={{ width: '60px', height: '60px', borderRadius: '14px', backgroundColor: '#fffbeb', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '16px' }}>
                <i className="flaticon-038-wall-clock" style={{ fontSize: '28px', color: '#f59e0b', margin: 0 }}></i>
              </div>
              <div>
                <p style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Pending</p>
                <h3 style={{ fontSize: '28px', fontWeight: '800', color: '#0f172a', margin: 0 }}>{stats.pending}</h3>
              </div>
            </div>
          </div>

          <div className="col-lg-3 col-md-6 mb-4">
            <div style={statCardStyle} className="stat-card">
              <div style={{ width: '60px', height: '60px', borderRadius: '14px', backgroundColor: '#fff0eb', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '16px' }}>
                <i className="fa fa-inr" style={{ fontSize: '28px', color: '#f43f00', margin: 0 }}></i>
              </div>
              <div>
                <p style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Borrowed</p>
                <h3 style={{ fontSize: '28px', fontWeight: '800', color: '#0f172a', margin: 0 }}>₹{stats.totalAmount.toLocaleString()}</h3>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="row">
          {/* Recent Activity Table */}
          <div className="col-lg-8 mb-4">
            <div style={{ backgroundColor: '#ffffff', borderRadius: '20px', padding: '30px', boxShadow: '0 12px 35px rgba(0, 0, 0, 0.04)', height: '100%' }}>
              <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
                <h4 style={{ fontWeight: '700', color: '#1e293b', margin: 0 }}>Recent Activity</h4>
                <Link to="/my-loans" style={{ color: '#f43f00', fontWeight: '600', fontSize: '0.9rem', textDecoration: 'none' }}>View All <i className="fa fa-arrow-right ml-1"></i></Link>
              </div>

              {recentLoans.length === 0 ? (
                <div className="text-center py-5">
                  <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                    <i className="fa fa-folder-open-o" style={{ fontSize: '32px', color: '#cbd5e1' }}></i>
                  </div>
                  <h5 style={{ color: '#475569', fontWeight: '600' }}>No Loan History</h5>
                  <p style={{ color: '#94a3b8' }}>Apply for a loan to see your activity here.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-borderless" style={{ borderCollapse: 'separate', borderSpacing: '0 10px' }}>
                    <thead>
                      <tr>
                        <th style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', padding: '0 15px 10px' }}>Loan Type</th>
                        <th style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', padding: '0 15px 10px' }}>Amount</th>
                        <th style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', padding: '0 15px 10px' }}>Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentLoans.map(loan => (
                        <tr key={loan.id} style={{ backgroundColor: '#f8fafc', borderRadius: '12px' }}>
                          <td style={{ padding: '16px 15px', borderRadius: '12px 0 0 12px' }}>
                            <div className="d-flex align-items-center">
                              <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#fff', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '12px' }}>
                                <i className="fa fa-briefcase" style={{ color: '#3b82f6' }}></i>
                              </div>
                              <div>
                                <strong style={{ color: '#0f172a', display: 'block' }}>{loan.loanProduct?.name || 'Personal Loan'}</strong>
                                <span style={{ color: '#64748b', fontSize: '0.8rem' }}>ID: #{loan.id}</span>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '16px 15px', verticalAlign: 'middle', fontWeight: '700', color: '#1e293b' }}>
                            ₹{loan.amount?.toLocaleString()}
                          </td>
                          <td style={{ padding: '16px 15px', verticalAlign: 'middle', color: '#475569', borderRadius: '0 12px 12px 0' }}>
                            {loan.termMonths} Months
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions & Setup Progress */}
          <div className="col-lg-4 mb-4">
            {/* Quick Actions */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '20px', padding: '30px', boxShadow: '0 12px 35px rgba(0, 0, 0, 0.04)', marginBottom: '30px' }}>
              <h5 style={{ fontWeight: '700', color: '#1e293b', marginBottom: '25px' }}>Quick Actions</h5>
              
              <Link to="/apply" className="d-flex align-items-center mb-3" style={{ padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textDecoration: 'none', transition: 'background-color 0.2s', backgroundColor: '#f8fafc' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#fff0eb', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '15px' }}>
                  <i className="fa fa-paper-plane" style={{ color: '#f43f00' }}></i>
                </div>
                <div>
                  <h6 style={{ margin: 0, fontWeight: '700', color: '#0f172a' }}>Apply for a Loan</h6>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>Start a new application</p>
                </div>
                <i className="fa fa-chevron-right ml-auto" style={{ color: '#cbd5e1' }}></i>
              </Link>

              <Link to="/profile" className="d-flex align-items-center mb-3" style={{ padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', textDecoration: 'none', transition: 'background-color 0.2s', backgroundColor: '#f8fafc' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '15px' }}>
                  <i className="fa fa-user" style={{ color: '#3b82f6' }}></i>
                </div>
                <div>
                  <h6 style={{ margin: 0, fontWeight: '700', color: '#0f172a' }}>Update Profile</h6>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>Manage KYC & Banks</p>
                </div>
                <i className="fa fa-chevron-right ml-auto" style={{ color: '#cbd5e1' }}></i>
              </Link>
            </div>

            {/* Help / Support Block */}
            <div style={{ backgroundColor: '#0f172a', borderRadius: '20px', padding: '30px', color: '#fff', backgroundImage: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', right: '-20px', top: '-20px', opacity: 0.1 }}>
                <i className="fa fa-headphones" style={{ fontSize: '120px' }}></i>
              </div>
              <h5 style={{ fontWeight: '700', color: '#fff', marginBottom: '15px', position: 'relative', zIndex: 1 }}>Need Assistance?</h5>
              <p style={{ fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '25px', position: 'relative', zIndex: 1 }}>Our support team is available 24/7 to help you with your loan applications.</p>
              <button className="btn w-100" style={{ backgroundColor: '#fff', color: '#0f172a', fontWeight: '700', borderRadius: '10px', padding: '12px' }}>Contact Support</button>
            </div>

          </div>
        </div>
      </div>
      
      <style>{`
        .stat-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 35px rgba(0,0,0,0.06) !important;
        }
      `}</style>
    </section>
  );
}
