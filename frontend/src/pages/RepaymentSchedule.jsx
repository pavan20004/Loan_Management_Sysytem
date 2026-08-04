import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axiosConfig';

export default function RepaymentSchedule() {
  const { id } = useParams();
  const [schedules, setSchedules] = useState([]);
  const roles = JSON.parse(sessionStorage.getItem('roles') || '[]');
  const isCustomer = roles.includes('ROLE_CUSTOMER');

  useEffect(() => {
    fetchSchedules();
  }, [id]);

  const fetchSchedules = async () => {
    try {
      const res = await api.get(`/repayments/loan/${id}`);
      setSchedules(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const initiateRazorpayPayment = async (amount, referenceId, type) => {
    try {
      const orderRes = await api.post('/payments/create-order', {
        amount: amount,
        referenceId: referenceId,
        type: type
      });
      
      const options = {
        key: 'rzp_test_SUe5qwcCNGi5LM',
        amount: orderRes.data.amount,
        currency: orderRes.data.currency,
        name: 'Loan Management System',
        description: type === 'INSTALLMENT' ? 'EMI Payment' : 'Full Loan Repayment',
        order_id: orderRes.data.orderId,
        handler: async function (response) {
          try {
            await api.post('/payments/verify', {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              referenceId: referenceId,
              type: type
            });
            fetchSchedules();
            alert('Payment successful!');
          } catch (err) {
            alert('Payment verification failed');
          }
        },
        theme: {
          color: '#3182ce'
        }
      };
      
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      alert('Could not initiate payment');
    }
  };

  const handlePay = (scheduleId, amountDue) => {
    initiateRazorpayPayment(amountDue, scheduleId, 'INSTALLMENT');
  };

  const pendingSchedules = schedules.filter(s => s.status === 'PENDING');
  const totalPending = pendingSchedules.reduce((sum, s) => sum + s.amountDue, 0);

  const handlePayFull = () => {
    if (!window.confirm(`Are you sure you want to fully repay the loan? Outstanding Amount: ₹${totalPending.toLocaleString()}`)) {
      return;
    }
    initiateRazorpayPayment(totalPending, id, 'FULL_REPAYMENT');
  };

  return (
    <section className="elements-section spad" style={{ backgroundColor: '#f8f9fa', minHeight: 'calc(100vh - 80px)', padding: '60px 0' }}>
      <div className="container">
        <div className="element p-5" style={{ borderRadius: '20px', boxShadow: '0 15px 40px rgba(0,0,0,0.04)', backgroundColor: '#ffffff', border: '1px solid rgba(0,0,0,0.05)' }}>
          <div className="mb-4">
            <Link to="/loans" className="btn btn-link pl-0" style={{ color: '#4a5568', fontWeight: '600', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.color = '#2b6cb0'} onMouseLeave={(e) => e.currentTarget.style.color = '#4a5568'}>
              <i className="fa fa-arrow-left mr-2"></i> Back to Loans
            </Link>
          </div>
          
          <div className="d-flex justify-content-between align-items-center mb-5 border-bottom pb-4">
            <h2 className="el-title mb-0" style={{ fontWeight: '800', color: '#1a202c', fontSize: '2rem', letterSpacing: '-0.5px' }}>
              Repayment Schedule
            </h2>
            <div className="d-flex align-items-center">
              {isCustomer && pendingSchedules.length > 0 && (
                <button 
                  onClick={handlePayFull} 
                  className="btn mr-3" 
                  style={{ backgroundColor: '#38a169', color: '#fff', fontWeight: '700', borderRadius: '30px', padding: '8px 20px', border: 'none', boxShadow: '0 4px 10px rgba(56, 161, 105, 0.2)', transition: 'transform 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  Pay Full Loan (₹{totalPending.toLocaleString()})
                </button>
              )}
              <span style={{ backgroundColor: '#edf2f7', color: '#4a5568', padding: '8px 16px', borderRadius: '30px', fontSize: '0.9rem', fontWeight: '600' }}>
                Loan #{id}
              </span>
            </div>
          </div>
          
          <div className="table-responsive">
            <table className="table" style={{ borderCollapse: 'separate', borderSpacing: '0 12px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f7fafc', color: '#4a5568', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>
                  <th style={{ border: 'none', padding: '16px 20px', borderTopLeftRadius: '12px', borderBottomLeftRadius: '12px', fontWeight: '700' }}>Due Date</th>
                  <th style={{ border: 'none', padding: '16px 20px', fontWeight: '700' }}>Amount Due</th>
                  <th style={{ border: 'none', padding: '16px 20px', fontWeight: '700' }}>Status</th>
                  <th style={{ border: 'none', padding: '16px 20px', fontWeight: '700' }}>Payment Date</th>
                  <th className="text-right" style={{ border: 'none', padding: '16px 20px', borderTopRightRadius: '12px', borderBottomRightRadius: '12px', fontWeight: '700' }}>Actions</th>
                </tr>
              </thead>
              <tbody style={{ border: 'none' }}>
                {schedules.map((schedule) => (
                  <tr 
                    key={schedule.id}
                    style={{ 
                      boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                      transition: 'all 0.3s ease',
                      backgroundColor: '#ffffff',
                      border: '1px solid #edf2f7',
                    }}
                    onMouseEnter={(e) => { 
                      e.currentTarget.style.transform = 'translateY(-2px)'; 
                      e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.06)'; 
                      e.currentTarget.style.borderColor = '#e2e8f0';
                    }}
                    onMouseLeave={(e) => { 
                      e.currentTarget.style.transform = 'translateY(0)'; 
                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.02)'; 
                      e.currentTarget.style.borderColor = 'transparent';
                    }}
                  >
                    <td style={{ verticalAlign: 'middle', borderTop: 'none', padding: '20px', borderTopLeftRadius: '12px', borderBottomLeftRadius: '12px', fontWeight: '600', color: '#2d3748' }}>
                      {schedule.dueDate}
                    </td>
                    <td style={{ verticalAlign: 'middle', borderTop: 'none', padding: '20px', color: '#38a169', fontWeight: '800', fontSize: '1.1rem' }}>
                      ₹{schedule.amountDue?.toLocaleString()}
                    </td>
                    <td style={{ verticalAlign: 'middle', borderTop: 'none', padding: '20px' }}>
                      <span className={`badge ${schedule.status === 'PAID' ? 'badge-success' : 'badge-warning'}`} style={{ padding: '8px 16px', fontSize: '12px', borderRadius: '30px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {schedule.status}
                      </span>
                    </td>
                    <td style={{ verticalAlign: 'middle', borderTop: 'none', padding: '20px', color: '#718096', fontWeight: '500' }}>
                      {schedule.paymentDate || <span style={{ opacity: 0.5 }}>Pending</span>}
                    </td>
                    <td className="text-right" style={{ verticalAlign: 'middle', borderTop: 'none', padding: '20px', borderTopRightRadius: '12px', borderBottomRightRadius: '12px' }}>
                      {isCustomer && schedule.status === 'PENDING' && (
                        <button onClick={() => handlePay(schedule.id, schedule.amountDue)} className="site-btn sb-dark" style={{ padding: '8px 24px', borderRadius: '8px', fontWeight: '600', transition: 'all 0.2s', backgroundColor: '#3182ce', border: 'none', color: '#fff' }}>
                          Pay Now
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {schedules.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-5">
                      <div style={{ color: '#a0aec0', fontSize: '1.1rem', fontWeight: '500' }}>
                        <i className="fa fa-calendar-times-o mb-3" style={{ fontSize: '3rem', display: 'block', opacity: 0.5 }}></i>
                        No repayment schedules found.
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
  );
}
