import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axiosConfig';

export default function LoanApply() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const categoryIdParam = queryParams.get('categoryId');
  const productIdParam = queryParams.get('productId');
  const customAmountParam = queryParams.get('customAmount');
  const customInterestParam = queryParams.get('customInterest');
  const customTenureParam = queryParams.get('customTenure');

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  
  const [applicationData, setApplicationData] = useState({
    monthlyIncome: '',
    employmentStatus: 'Employed',
    companyDetails: '',
    businessDetails: '',
    bankName: '',
    bankAccountNumber: '',
    bankIfscCode: '',
    panCardDetails: '',
    adhaarCardDetails: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          api.get('/loan-products'),
          api.get('/loan-categories')
        ]);
        setProducts(prodRes.data);
        setCategories(catRes.data);

        // Fetch customer profile & bank accounts if logged in as Customer
        const roles = JSON.parse(sessionStorage.getItem('roles') || '[]');
        if (roles.includes('ROLE_CUSTOMER')) {
          const [profileRes, bankRes] = await Promise.all([
            api.get('/customers/me'),
            api.get('/bank-accounts')
          ]);
          
          const profile = profileRes.data;
          const bankAccounts = bankRes.data;
          
          // Find primary bank account or first bank account
          const primaryBank = bankAccounts.find(acc => acc.primary || acc.isPrimary) || bankAccounts[0];
          
          setApplicationData(prev => ({
            ...prev,
            bankName: primaryBank ? primaryBank.bankName : '',
            bankAccountNumber: primaryBank ? primaryBank.accountNumber : '',
            bankIfscCode: primaryBank ? primaryBank.ifscCode : '',
            panCardDetails: profile.panCardNumber || '',
            adhaarCardDetails: profile.aadhaarCardNumber ? profile.aadhaarCardNumber.replace(/[^0-9]/g, '') : ''
          }));
        }
      } catch (err) {
        console.error('Failed to load data', err);
      } finally {
        setFetching(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (products.length > 0 && categories.length > 0) {
      if (customAmountParam && customInterestParam && customTenureParam) {
        const virtualProduct = {
          id: null,
          name: 'Custom Calculator Loan',
          description: 'Custom loan request configured from the calculator on the homepage.',
          loanAmount: parseFloat(customAmountParam),
          baseInterestRate: parseFloat(customInterestParam),
          termMonths: parseInt(customTenureParam),
          isCustom: true
        };
        setSelectedProduct(virtualProduct);
      } else if (productIdParam) {
        const prod = products.find(p => p.id.toString() === productIdParam);
        if (prod) {
          setSelectedProduct(prod);
          if (prod.category) {
            const cat = categories.find(c => c.id === prod.category.id);
            setSelectedCategory(cat || prod.category);
          }
        }
      } else if (categoryIdParam) {
        const cat = categories.find(c => c.id.toString() === categoryIdParam);
        if (cat) {
          setSelectedCategory(cat);
        }
      }
    }
  }, [products, categories, categoryIdParam, productIdParam, customAmountParam, customInterestParam, customTenureParam]);

  const calculateEMI = (principal, annualRate, months) => {
    if (!principal || !months) return 0;
    if (annualRate === 0) return principal / months;
    const r = (annualRate / 12) / 100;
    const emi = principal * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
    return emi;
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setLoading(true);
    try {
      await api.post('/loans', {
        productId: selectedProduct.isCustom ? null : selectedProduct.id,
        customAmount: selectedProduct.isCustom ? selectedProduct.loanAmount : null,
        customInterestRate: selectedProduct.isCustom ? selectedProduct.baseInterestRate : null,
        customTermMonths: selectedProduct.isCustom ? selectedProduct.termMonths : null,
        monthlyIncome: applicationData.employmentStatus === 'Employed' ? parseFloat(applicationData.monthlyIncome) : 0,
        employmentStatus: applicationData.employmentStatus,
        companyDetails: applicationData.employmentStatus === 'Employed' ? applicationData.companyDetails : null,
        businessDetails: applicationData.employmentStatus === 'Self-Employed' ? applicationData.businessDetails : null,
        bankName: applicationData.bankName,
        bankAccountNumber: applicationData.bankAccountNumber,
        bankIfscCode: applicationData.bankIfscCode,
        panCardDetails: applicationData.panCardDetails,
        adhaarCardDetails: applicationData.adhaarCardDetails
      });
      navigate('/loans');
    } catch (err) {
      alert('Failed to apply for loan');
    } finally {
      setLoading(false);
    }
  };

  const handleProductSelect = (product) => {
    setSelectedProduct(product);
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
  };

  const filteredProducts = selectedCategory 
    ? products.filter(p => p.category?.id === selectedCategory.id)
    : products;

  const emi = calculateEMI(selectedProduct?.loanAmount, selectedProduct?.baseInterestRate, selectedProduct?.termMonths);

  return (
    <section className="elements-section spad">
      <div className="container">
        {fetching ? (
          <div className="text-center"><h4>Loading products...</h4></div>
        ) : (
          <>
            {/* View 1: Select Loan Category */}
            {!selectedCategory && !selectedProduct && (
              <div className="element animate-fade-in">
                <h2 className="el-title">Select Loan Category</h2>
                <p>Choose the type of loan you are looking for.</p>
                
                <div className="row mt-5">
                  {categories.map((category) => (
                    <div key={category.id} className="col-lg-3 col-sm-6 mb-4 animate-slide-up delay-1" onClick={() => handleCategorySelect(category)} style={{ cursor: 'pointer' }}>
                      <div className="icon-box-item hover-card">
                        <div className="ib-icon">
                          <i className="flaticon-038-wall-clock"></i>
                        </div>
                        <div className="ib-text">
                          <h5>{category.name}</h5>
                          <p>{category.description}</p>
                          <span style={{ color: '#f43f00', fontWeight: 'bold' }}>View Products &raquo;</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {categories.length === 0 && <p className="text-muted w-100 text-center">No loan categories available right now.</p>}
                </div>
              </div>
            )}

            {/* View 2: Select Loan Product */}
            {selectedCategory && !selectedProduct && (
              <div className="element animate-fade-in">
                <button className="btn btn-link pl-0 mb-3" onClick={() => setSelectedCategory(null)} style={{ color: '#666' }}>
                  &larr; Back to Categories
                </button>
                <h2 className="el-title">{selectedCategory.name} Products</h2>
                <p>Choose the loan product that best fits your financial needs.</p>
                
                <div className="row mt-5">
                  {filteredProducts.map((product) => (
                    <div key={product.id} className="col-lg-4 col-sm-6 mb-4 animate-slide-up delay-1" onClick={() => handleProductSelect(product)} style={{ cursor: 'pointer' }}>
                      <div className="icon-box-item hover-card">
                        <div className="ib-icon">
                          <i className={product.iconClass || 'flaticon-004-assistance'}></i>
                        </div>
                        <div className="ib-text">
                          <h3 style={{ color: '#f43f00', fontSize: '32px' }}>₹{product.loanAmount.toLocaleString()}</h3>
                          <p className="mb-3">{product.description}</p>
                          <small className="d-block mt-2">Interest Rate: {product.baseInterestRate}% p.a.</small>
                          <small className="d-block">Tenure: {product.termMonths} months</small>
                          <small className="d-block mb-3">Est. EMI: ₹{calculateEMI(product.loanAmount, product.baseInterestRate, product.termMonths).toFixed(2)}/mo</small>
                          <span style={{ color: '#f43f00', fontWeight: 'bold' }}>Apply Now &raquo;</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {filteredProducts.length === 0 && <p className="text-muted w-100 text-center">No loan products available in this category right now.</p>}
                </div>
              </div>
            )}

            {/* View 3: Application Form */}
            {selectedProduct && (
              <div className="element animate-fade-in">
                <button className="btn btn-link pl-0 mb-3" onClick={() => setSelectedProduct(null)} style={{ color: '#666' }}>
                  &larr; Back to Products
                </button>
                <h2 className="el-title">Apply for {selectedProduct.name}</h2>

                <div className="row justify-content-center">
                  <div className="col-lg-8">
                    <form className="contact-form glass-panel animate-slide-up" style={{ padding: '40px', margin: '20px 0' }} onSubmit={handleApply}>
                      
                      <div className="row text-center mb-5 border-bottom pb-4">
                        <div className="col-md-6 mb-3">
                          <p className="mb-1 text-muted">Amount Limit</p>
                          <h5>₹{selectedProduct.loanAmount.toLocaleString()}</h5>
                        </div>
                        <div className="col-md-6">
                          <p className="mb-1 text-muted">Base Interest Rate</p>
                          <h5 style={{ color: '#f43f00' }}>{selectedProduct.baseInterestRate}% p.a.</h5>
                        </div>
                      </div>

                      <h4 className="mb-4">Loan Details</h4>
                      <div className="row">
                        <div className="col-md-12 mb-4">
                          <label>Bank Name</label>
                          <input 
                            type="text" 
                            className="modern-input" 
                            required
                            value={applicationData.bankName}
                            onChange={(e) => setApplicationData({...applicationData, bankName: e.target.value})}
                          />
                        </div>
                        <div className="col-md-6 mb-4">
                          <label>Bank Account Number</label>
                          <input 
                            type="text" 
                            className="modern-input" 
                            required
                            value={applicationData.bankAccountNumber}
                            onChange={(e) => setApplicationData({...applicationData, bankAccountNumber: e.target.value})}
                          />
                        </div>
                        <div className="col-md-6 mb-4">
                          <label>Bank IFSC Code</label>
                          <input 
                            type="text" 
                            className="modern-input" 
                            required
                            value={applicationData.bankIfscCode}
                            onChange={(e) => setApplicationData({...applicationData, bankIfscCode: e.target.value})}
                          />
                        </div>
                        <div className="col-md-6 mb-4">
                          <label>PAN Card Details</label>
                          <input 
                            type="text"
                            className="modern-input" 
                            required
                            value={applicationData.panCardDetails}
                            onChange={(e) => setApplicationData({...applicationData, panCardDetails: e.target.value.toUpperCase()})}
                          />
                        </div>
                        <div className="col-md-6 mb-4">
                          <label>Aadhaar Card Details</label>
                          <input 
                            type="text" 
                            className="modern-input" 
                            required
                            value={applicationData.adhaarCardDetails}
                            onChange={(e) => setApplicationData({...applicationData, adhaarCardDetails: e.target.value.replace(/[^0-9]/g, '')})}
                          />
                        </div>
                      </div>

                      <div className="alert alert-secondary text-center mb-5">
                        <h5 className="mb-1">Estimated EMI</h5>
                        <h2 style={{ color: '#28a745' }}>₹{emi ? emi.toFixed(2) : '0.00'} <small style={{fontSize: '1rem', color: '#666'}}>/mo</small></h2>
                        <small>Actual EMI may vary based on your final credit score</small>
                      </div>

                      <h4 className="mb-4">Customer Verification</h4>
                      <div className="row">
                        <div className="col-md-12 mb-4">
                          <select 
                            value={applicationData.employmentStatus}
                            onChange={(e) => setApplicationData({...applicationData, employmentStatus: e.target.value})}
                            className="modern-input mb-3"
                          >
                            <option value="Employed">Employed</option>
                            <option value="Self-Employed">Self-Employed</option>
                          </select>
                        </div>
                        {applicationData.employmentStatus === 'Employed' && (
                          <>
                            <div className="col-md-12 mb-4">
                              <input 
                                type="text" 
                                required 
                                className="modern-input"
                                value={applicationData.companyDetails}
                                onChange={(e) => setApplicationData({...applicationData, companyDetails: e.target.value})}
                                placeholder="Company Name & Details" 
                              />
                            </div>
                            <div className="col-md-12 mb-4">
                              <input 
                                type="number" 
                                required 
                                className="modern-input"
                                value={applicationData.monthlyIncome}
                                onChange={(e) => setApplicationData({...applicationData, monthlyIncome: e.target.value})}
                                placeholder="Monthly Salary (₹)" 
                              />
                            </div>
                          </>
                        )}
                        {applicationData.employmentStatus === 'Self-Employed' && (
                          <div className="col-md-12 mb-4">
                            <input 
                              type="text" 
                              required 
                              className="modern-input"
                              value={applicationData.businessDetails}
                              onChange={(e) => setApplicationData({...applicationData, businessDetails: e.target.value})}
                              placeholder="Business Details" 
                            />
                          </div>
                        )}
                      </div>

                      <button 
                        type="submit"
                        disabled={loading || 
                          (applicationData.employmentStatus === 'Employed' && (!applicationData.monthlyIncome || !applicationData.companyDetails)) || 
                          (applicationData.employmentStatus === 'Self-Employed' && !applicationData.businessDetails) ||
                          !applicationData.bankName || !applicationData.bankAccountNumber || !applicationData.bankIfscCode || !applicationData.panCardDetails || !applicationData.adhaarCardDetails}
                        className="btn-primary-modern animate-fade-in delay-2"
                      >
                        {loading ? 'Processing...' : 'Confirm and Apply'}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
