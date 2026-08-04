import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosConfig';

export default function LoanList() {
  const [loans, setLoans] = useState([]);
  const [selectedLoanDetails, setSelectedLoanDetails] = useState(null);
  const roles = JSON.parse(sessionStorage.getItem('roles') || '[]');
  const isAdmin = roles.includes('ROLE_ADMIN');

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      const endpoint = isAdmin ? '/loans' : '/loans/my-loans';
      const res = await api.get(endpoint);
      setLoans(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAction = async (id, action) => {
    try {
      await api.put(`/loans/${id}/${action}`);
      fetchLoans();
    } catch (err) {
      alert(`Failed to ${action} loan`);
    }
  };

  const statusColor = (status) => {
    switch (status) {
      case 'APPROVED': return 'badge badge-success';
      case 'REJECTED': return 'badge badge-danger';
      default: return 'badge badge-warning';
    }
  };

  return (
    <>
      <section className="elements-section spad" style={{ backgroundColor: '#f8f9fa', minHeight: 'calc(100vh - 80px)', padding: '60px 0' }}>
        <div className="container">
          <div className="element p-5" style={{ borderRadius: '20px', boxShadow: '0 15px 40px rgba(0,0,0,0.04)', backgroundColor: '#ffffff', border: '1px solid rgba(0,0,0,0.05)' }}>
            <div className="d-flex justify-content-between align-items-center mb-5">
              <h2 className="el-title mb-0" style={{ fontWeight: '800', color: '#1a202c', fontSize: '2rem', letterSpacing: '-0.5px' }}>
                {isAdmin ? 'All Loan Applications' : 'My Loans'}
              </h2>
              <span style={{ backgroundColor: '#edf2f7', color: '#4a5568', padding: '8px 16px', borderRadius: '30px', fontSize: '0.9rem', fontWeight: '600' }}>
                {loans.length} {loans.length === 1 ? 'Loan' : 'Loans'}
              </span>
            </div>
            
            <div className="table-responsive">
              <table className="table" style={{ borderCollapse: 'separate', borderSpacing: '0 12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f7fafc', color: '#4a5568', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>
                    <th style={{ border: 'none', padding: '16px 20px', borderTopLeftRadius: '12px', borderBottomLeftRadius: '12px', fontWeight: '700' }}>ID</th>
                    {isAdmin && <th style={{ border: 'none', padding: '16px 20px', fontWeight: '700' }}>Customer</th>}
                    {isAdmin && <th style={{ border: 'none', padding: '16px 20px', fontWeight: '700' }}>Phone</th>}
                    <th style={{ border: 'none', padding: '16px 20px', fontWeight: '700' }}>Amount</th>
                    <th style={{ border: 'none', padding: '16px 20px', fontWeight: '700' }}>Term</th>
                    {isAdmin && <th style={{ border: 'none', padding: '16px 20px', fontWeight: '700' }}>Status</th>}
                    <th className="text-right" style={{ border: 'none', padding: '16px 20px', borderTopRightRadius: '12px', borderBottomRightRadius: '12px', fontWeight: '700' }}>Actions</th>
                  </tr>
                </thead>
                <tbody style={{ border: 'none' }}>
                  {loans.map((loan) => (
                    <tr 
                      key={loan.id} 
                      onClick={() => isAdmin && setSelectedLoanDetails(loan)}
                      style={{ 
                        cursor: isAdmin ? 'pointer' : 'default', 
                        boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                        transition: 'all 0.3s ease',
                        backgroundColor: '#ffffff',
                        border: '1px solid #edf2f7',
                      }}
                      onMouseEnter={(e) => { 
                        if (isAdmin) {
                          e.currentTarget.style.transform = 'translateY(-3px)'; 
                          e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.08)'; 
                          e.currentTarget.style.borderColor = '#e2e8f0';
                        }
                      }}
                      onMouseLeave={(e) => { 
                        if (isAdmin) {
                          e.currentTarget.style.transform = 'translateY(0)'; 
                          e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.02)'; 
                          e.currentTarget.style.borderColor = 'transparent';
                        }
                      }}
                    >
                      <td style={{ verticalAlign: 'middle', borderTop: 'none', padding: '20px', borderTopLeftRadius: '12px', borderBottomLeftRadius: '12px' }}>
                        <span style={{ backgroundColor: '#edf2f7', color: '#4a5568', padding: '6px 12px', borderRadius: '8px', fontWeight: '700', fontSize: '0.85rem' }}>
                          #{loan.id}
                        </span>
                      </td>
                      {isAdmin && (
                        <td style={{ verticalAlign: 'middle', borderTop: 'none', padding: '20px' }}>
                          <div style={{ fontWeight: '600', color: '#2d3748' }}>{loan.customer?.firstName} {loan.customer?.lastName}</div>
                          <div style={{ fontSize: '0.8rem', color: '#718096' }}>{loan.customer?.email}</div>
                        </td>
                      )}
                      {isAdmin && <td style={{ verticalAlign: 'middle', borderTop: 'none', padding: '20px', color: '#4a5568' }}>{loan.customer?.phone}</td>}
                      <td style={{ verticalAlign: 'middle', borderTop: 'none', padding: '20px', color: '#38a169', fontWeight: '700', fontSize: '1.1rem' }}>
                        ₹{loan.amount?.toLocaleString()}
                      </td>
                      <td style={{ verticalAlign: 'middle', borderTop: 'none', padding: '20px', color: '#4a5568', fontWeight: '500' }}>
                        {loan.termMonths} <span style={{ fontSize: '0.85rem', color: '#a0aec0' }}>months</span>
                      </td>
                      {isAdmin && (
                        <td style={{ verticalAlign: 'middle', borderTop: 'none', padding: '20px' }}>
                          <span className={statusColor(loan.status)} style={{ padding: '8px 16px', fontSize: '12px', borderRadius: '30px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            {loan.status}
                          </span>
                        </td>
                      )}
                      <td className="text-right" onClick={(e) => e.stopPropagation()} style={{ verticalAlign: 'middle', borderTop: 'none', padding: '20px', borderTopRightRadius: '12px', borderBottomRightRadius: '12px' }}>
                        {isAdmin && loan.status === 'PENDING' && (
                          <div className="d-flex justify-content-end">
                            <button onClick={() => handleAction(loan.id, 'approve')} className="site-btn sb-dark mr-2" style={{ padding: '8px 20px', borderRadius: '8px', fontWeight: '600', transition: 'all 0.2s' }}>Approve</button>
                            <button onClick={() => handleAction(loan.id, 'reject')} className="site-btn" style={{ padding: '8px 20px', backgroundColor: '#e53e3e', border: 'none', borderRadius: '8px', fontWeight: '600', transition: 'all 0.2s' }}>Reject</button>
                          </div>
                        )}
                        {loan.status === 'APPROVED' && (
                          <Link to={`/loans/${loan.id}/repayments`} className="site-btn" style={{ padding: '8px 24px', borderRadius: '8px', backgroundColor: '#3182ce', border: 'none', fontWeight: '600', transition: 'all 0.2s', display: 'inline-block' }}>
                            View Schedule
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                  {loans.length === 0 && (
                    <tr>
                      <td colSpan={isAdmin ? "7" : "4"} className="text-center py-5">
                        <div style={{ color: '#a0aec0', fontSize: '1.1rem', fontWeight: '500' }}>
                          <i className="fa fa-folder-open-o mb-3" style={{ fontSize: '3rem', display: 'block', opacity: 0.5 }}></i>
                          No loans found.
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
      
      {/* Customer Details Modal */}
      {selectedLoanDetails && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          backgroundColor: 'rgba(26, 32, 44, 0.8)', zIndex: 1050,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(4px)'
        }} onClick={() => setSelectedLoanDetails(null)}>
          <div className="glass-panel animate-slide-up" style={{ width: '90%', maxWidth: '700px', backgroundColor: '#ffffff', borderRadius: '24px', padding: '40px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }} onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-4 pb-3" style={{ borderBottom: '2px solid #edf2f7' }}>
              <div>
                <h4 className="mb-1" style={{ fontWeight: '800', color: '#2d3748' }}>Application Details</h4>
                <div style={{ fontSize: '0.9rem', color: '#718096', fontWeight: '600' }}>ID: #{selectedLoanDetails.id}</div>
              </div>
              <button onClick={() => setSelectedLoanDetails(null)} style={{ background: '#edf2f7', border: 'none', width: '40px', height: '40px', borderRadius: '50%', color: '#4a5568', fontSize: '1.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={(e) => { e.currentTarget.style.background = '#e2e8f0'; }} onMouseLeave={(e) => { e.currentTarget.style.background = '#edf2f7'; }}>
                &times;
              </button>
            </div>
            
            <div className="row mt-4">
              <div className="col-md-6 mb-4">
                <div style={{ padding: '20px', backgroundColor: '#f7fafc', borderRadius: '16px', height: '100%' }}>
                  <h5 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#4a5568', fontWeight: '700', marginBottom: '15px' }}>Personal Information</h5>
                  <div style={{ marginBottom: '10px' }}><span style={{ color: '#718096', fontSize: '0.9rem' }}>Name:</span> <strong style={{ color: '#2d3748', display: 'block' }}>{selectedLoanDetails.customer?.firstName} {selectedLoanDetails.customer?.lastName}</strong></div>
                  <div style={{ marginBottom: '10px' }}><span style={{ color: '#718096', fontSize: '0.9rem' }}>Email:</span> <strong style={{ color: '#2d3748', display: 'block' }}>{selectedLoanDetails.customer?.email}</strong></div>
                  <div><span style={{ color: '#718096', fontSize: '0.9rem' }}>Phone:</span> <strong style={{ color: '#2d3748', display: 'block' }}>{selectedLoanDetails.customer?.phone}</strong></div>
                </div>
              </div>
              
              <div className="col-md-6 mb-4">
                <div style={{ padding: '20px', backgroundColor: '#f7fafc', borderRadius: '16px', height: '100%' }}>
                  <h5 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#4a5568', fontWeight: '700', marginBottom: '15px' }}>Financial & Employment</h5>
                  <div style={{ marginBottom: '10px' }}><span style={{ color: '#718096', fontSize: '0.9rem' }}>Monthly Income:</span> <strong style={{ color: '#38a169', display: 'block' }}>₹{selectedLoanDetails.monthlyIncome?.toLocaleString()}</strong></div>
                  <div style={{ marginBottom: '10px' }}><span style={{ color: '#718096', fontSize: '0.9rem' }}>Status:</span> <strong style={{ color: '#2d3748', display: 'block' }}>{selectedLoanDetails.employmentStatus}</strong></div>
                  {selectedLoanDetails.companyDetails && <div><span style={{ color: '#718096', fontSize: '0.9rem' }}>Company:</span> <strong style={{ color: '#2d3748', display: 'block' }}>{selectedLoanDetails.companyDetails}</strong></div>}
                  {selectedLoanDetails.businessDetails && <div><span style={{ color: '#718096', fontSize: '0.9rem' }}>Business:</span> <strong style={{ color: '#2d3748', display: 'block' }}>{selectedLoanDetails.businessDetails}</strong></div>}
                </div>
              </div>
              
              <div className="col-md-6 mb-4 mb-md-0">
                <div style={{ padding: '20px', backgroundColor: '#f7fafc', borderRadius: '16px', height: '100%' }}>
                  <h5 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#4a5568', fontWeight: '700', marginBottom: '15px' }}>Bank Details</h5>
                  <div style={{ marginBottom: '10px' }}><span style={{ color: '#718096', fontSize: '0.9rem' }}>Bank Name:</span> <strong style={{ color: '#2d3748', display: 'block' }}>{selectedLoanDetails.bankName}</strong></div>
                  <div style={{ marginBottom: '10px' }}><span style={{ color: '#718096', fontSize: '0.9rem' }}>Account Number:</span> <strong style={{ color: '#2d3748', display: 'block' }}>{selectedLoanDetails.bankAccountNumber}</strong></div>
                  <div><span style={{ color: '#718096', fontSize: '0.9rem' }}>IFSC Code:</span> <strong style={{ color: '#2d3748', display: 'block' }}>{selectedLoanDetails.bankIfscCode}</strong></div>
                </div>
              </div>

              <div className="col-md-6">
                <div style={{ padding: '20px', backgroundColor: '#f7fafc', borderRadius: '16px', height: '100%' }}>
                  <h5 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#4a5568', fontWeight: '700', marginBottom: '15px' }}>Verification</h5>
                  <div style={{ marginBottom: '10px' }}><span style={{ color: '#718096', fontSize: '0.9rem' }}>PAN Card:</span> <strong style={{ color: '#2d3748', display: 'block' }}>{selectedLoanDetails.panCardDetails}</strong></div>
                  <div style={{ marginBottom: '10px' }}><span style={{ color: '#718096', fontSize: '0.9rem' }}>Aadhaar Card:</span> <strong style={{ color: '#2d3748', display: 'block' }}>{selectedLoanDetails.adhaarCardDetails}</strong></div>
                  <div><span style={{ color: '#718096', fontSize: '0.9rem' }}>Credit Score:</span> <strong style={{ color: '#3182ce', display: 'block', fontSize: '1.2rem' }}>{selectedLoanDetails.creditScore}</strong></div>
                </div>
              </div>

              <div className="col-md-12 mt-4">
                <div style={{ padding: '20px', backgroundColor: '#edf2f7', borderRadius: '16px' }}>
                  <h5 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#4a5568', fontWeight: '700', marginBottom: '15px' }}>Requested Loan Details</h5>
                  <div className="row">
                    <div className="col-md-4 mb-2">
                      <span style={{ color: '#718096', fontSize: '0.9rem' }}>Purpose/Type:</span>
                      <strong style={{ color: '#2d3748', display: 'block', fontWeight: '700' }}>{selectedLoanDetails.purpose || 'Custom Request'}</strong>
                    </div>
                    <div className="col-md-4 mb-2">
                      <span style={{ color: '#718096', fontSize: '0.9rem' }}>Requested Amount:</span>
                      <strong style={{ color: '#38a169', display: 'block', fontSize: '1.1rem', fontWeight: '700' }}>₹{selectedLoanDetails.amount?.toLocaleString()}</strong>
                    </div>
                    <div className="col-md-4 mb-2">
                      <span style={{ color: '#718096', fontSize: '0.9rem' }}>Interest Rate:</span>
                      <strong style={{ color: '#f43f00', display: 'block', fontSize: '1.1rem', fontWeight: '700' }}>{selectedLoanDetails.appliedInterestRate}% p.a.</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
