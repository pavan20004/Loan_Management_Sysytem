import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

export default function AddCategory() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/loan-categories', formData);
      navigate('/admin/add-loan');
    } catch (err) {
      setError(err.response?.data || 'Failed to add category');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="elements-section spad">
      <div className="container">
        <div className="element">
          <h2 className="el-title">Add Loan Category</h2>
          
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="contact-form" style={{ border: '1px solid #eee', padding: '40px', borderRadius: '10px' }}>
                {error && <div className="alert alert-danger">{error}</div>}
                
                <form onSubmit={handleSubmit}>
                  <div className="row">
                    <div className="col-md-12 mb-4">
                      <label>Category Name <span className="text-danger">*</span></label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="e.g. Personal, Auto, Education"
                      />
                    </div>
                    
                    <div className="col-md-12 mb-4">
                      <label>Description <span className="text-danger">*</span></label>
                      <textarea
                        required
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        placeholder="Detailed description of the category..."
                        rows="4"
                        style={{ width: '100%', padding: '15px 20px', backgroundColor: '#f9f9f9', border: 'none', marginBottom: '10px' }}
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    className="site-btn sb-big w-100"
                    disabled={loading}
                  >
                    {loading ? 'Creating...' : 'Create Category'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
