import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

export default function AddLoanProduct() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    loanAmount: '',
    baseInterestRate: '',
    termMonths: '',
    categoryId: '',
    iconClass: 'flaticon-004-assistance' // Default icon
  });
  
  const [categories, setCategories] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/loan-categories');
        setCategories(res.data);
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Convert string values to appropriate numeric types where necessary
      const payload = {
        ...formData,
        loanAmount: parseFloat(formData.loanAmount),
        baseInterestRate: parseFloat(formData.baseInterestRate),
        termMonths: parseInt(formData.termMonths, 10),
        categoryId: parseInt(formData.categoryId, 10),
        active: true
      };

      await api.post('/loan-products', payload);
      setSuccess('Loan product created successfully!');
      
      // Optionally reset form after success
      setFormData({
        name: '',
        description: '',
        loanAmount: '',
        baseInterestRate: '',
        termMonths: '',
        categoryId: '',
        iconClass: 'flaticon-004-assistance'
      });
      
      // Navigate to dashboard after short delay
      setTimeout(() => navigate('/dashboard'), 2000);
      
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create loan product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="contact-section spad">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="contact-text text-center mb-5">
              <h2>Add New Loan Product</h2>
              <p>Configure a new loan offering for customers.</p>
            </div>

            {error && <div className="alert alert-danger mb-4">{error}</div>}
            {success && <div className="alert alert-success mb-4">{success}</div>}

            <form onSubmit={handleSubmit} className="contact-form">
              <div className="row">
                <div className="col-md-12 mb-4">
                  <label className="form-label font-weight-bold" style={{ display: 'block', textAlign: 'left', marginBottom: '8px' }}>Category</label>
                  <select 
                    name="categoryId" 
                    required 
                    value={formData.categoryId} 
                    onChange={handleChange}
                    style={{ width: '100%', padding: '15px 20px', backgroundColor: '#f9f9f9', border: 'none', marginBottom: '10px' }}
                  >
                    <option value="" disabled>Select a Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="col-md-12 mb-4">
                  <label className="form-label font-weight-bold" style={{ display: 'block', textAlign: 'left', marginBottom: '8px' }}>Description</label>
                  <textarea 
                    name="description" 
                    required 
                    placeholder="Describe the loan product..." 
                    value={formData.description} 
                    onChange={handleChange}
                    style={{ width: '100%', padding: '15px', border: 'none', backgroundColor: '#f9f9f9', height: '120px', marginBottom: '0' }}
                  ></textarea>
                </div>
                
                <div className="col-md-12 mb-4">
                  <label className="form-label font-weight-bold" style={{ display: 'block', textAlign: 'left', marginBottom: '8px' }}>Product Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    name="name" 
                    required 
                    placeholder="e.g. Premium Auto Loan" 
                    value={formData.name} 
                    onChange={handleChange} 
                    style={{ width: '100%', padding: '15px', border: 'none', backgroundColor: '#f9f9f9', height: '50px' }} 
                  />
                </div>
                
                <div className="col-md-12 mb-4">
                  <label className="form-label font-weight-bold" style={{ display: 'block', textAlign: 'left', marginBottom: '8px' }}>Loan Amount (₹)</label>
                  <input type="number" name="loanAmount" required placeholder="50000" min="0" step="100" value={formData.loanAmount} onChange={handleChange} />
                </div>
                
                <div className="col-md-12 mb-4">
                  <label className="form-label font-weight-bold" style={{ display: 'block', textAlign: 'left', marginBottom: '8px' }}>Base Interest Rate (%)</label>
                  <input type="number" name="baseInterestRate" required placeholder="5.5" min="0" step="0.1" value={formData.baseInterestRate} onChange={handleChange} />
                </div>

                <div className="col-md-12 mb-4">
                  <label className="form-label font-weight-bold" style={{ display: 'block', textAlign: 'left', marginBottom: '8px' }}>Term (Months)</label>
                  <input type="number" name="termMonths" required placeholder="12" min="1" step="1" value={formData.termMonths} onChange={handleChange} />
                </div>

                <div className="col-md-12 text-center mt-4">
                  <button type="submit" className="site-btn w-100" disabled={loading}>
                    {loading ? 'Creating...' : 'Create Loan Product'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
