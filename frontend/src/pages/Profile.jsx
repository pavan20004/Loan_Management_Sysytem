import { useEffect, useState, useRef } from 'react';
import api from '../api/axiosConfig';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [bankForm, setBankForm] = useState({ bankName: '', accountNumber: '', ifscCode: '' });
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [isEditingKyc, setIsEditingKyc] = useState(false);
  
  const [editForm, setEditForm] = useState({ firstName: '', lastName: '', email: '', phone: '', income: '', panCardNumber: '', aadhaarCardNumber: '' });
  const profilePhotoInputRef = useRef(null);
  const [photoUrl, setPhotoUrl] = useState(null);

  const roles = JSON.parse(sessionStorage.getItem('roles') || '[]');
  const isCustomer = roles.includes('ROLE_CUSTOMER');

  useEffect(() => {
    if (isCustomer) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [isCustomer]);

  const fetchData = async () => {
    try {
      const [profileRes, bankRes] = await Promise.all([
        api.get('/customers/me'),
        api.get('/bank-accounts')
      ]);
      setProfile(profileRes.data);
      setEditForm({
        firstName: profileRes.data.firstName || '',
        lastName: profileRes.data.lastName || '',
        email: profileRes.data.email || '',
        phone: profileRes.data.phone || '',
        income: profileRes.data.income || '',
        panCardNumber: profileRes.data.panCardNumber || '',
        aadhaarCardNumber: profileRes.data.aadhaarCardNumber || ''
      });
      setBankAccounts(bankRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile?.profilePhotoPath) {
      const endpoint = profile.profilePhotoPath.startsWith('/api') 
         ? profile.profilePhotoPath.substring(4) 
         : profile.profilePhotoPath;
      api.get(endpoint, { responseType: 'blob' })
        .then(response => {
           const url = URL.createObjectURL(response.data);
           setPhotoUrl(url);
        })
        .catch(err => console.error("Failed to load profile photo", err));
    }
  }, [profile?.profilePhotoPath]);

  const handleAddBank = async (e) => {
    e.preventDefault();
    try {
      await api.post('/bank-accounts', { ...bankForm, isPrimary: false });
      setBankForm({ bankName: '', accountNumber: '', ifscCode: '' });
      fetchData();
    } catch (err) {
      alert('Failed to add bank account');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/customers/profile', editForm);
      setIsEditingPersonal(false);
      setIsEditingKyc(false);
      fetchData();
    } catch (err) {
      alert('Failed to update profile');
    }
  };

  const handleProfilePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      await api.post('/customers/profile/photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchData();
    } catch (err) {
      alert('Failed to upload profile photo');
    }
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: 'var(--background)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="text-center animate-fade-in">
          <div className="spinner-border" role="status" style={{ width: '3rem', height: '3rem', color: 'var(--primary)', marginBottom: '15px' }}></div>
          <h5 className="gradient-text" style={{ fontWeight: '600' }}>Loading Profile...</h5>
        </div>
      </div>
    );
  }

  if (!isCustomer) {
    return (
      <div style={{ backgroundColor: 'var(--background)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="glass-panel text-center p-4 animate-slide-up" style={{ maxWidth: '400px' }}>
          <i className="flaticon-004-assistance" style={{ fontSize: '60px', color: 'var(--primary)', display: 'inline-block' }}></i>
          <h4 style={{ fontWeight: '700', color: 'var(--text-main)', marginTop: '10px' }}>Admin Profile</h4>
          <p className="text-muted mt-2" style={{ fontSize: '0.95rem' }}>Administrators do not have a standard customer profile.</p>
        </div>
      </div>
    );
  }

  const labelStyle = {
    fontSize: '11px',
    fontWeight: '600',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '2px',
    display: 'block'
  };

  const valueStyle = {
    fontSize: '0.95rem',
    color: 'var(--text-main)',
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    padding: '2px 0'
  };

  const compactInputStyle = {
    padding: '4px 8px',
    fontSize: '0.9rem',
    minHeight: '30px'
  };

  return (
    <div className="elements-section" style={{ backgroundColor: 'var(--background)', minHeight: '100vh', padding: '100px 0 250px', marginBottom: '100px' }}>
      <div className="container">
        {/* Compact Profile Header */}
        <div className="hover-card animate-slide-up" style={{ padding: '12px 15px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '15px', borderRadius: 'var(--radius-md)' }}>
          <div className="d-flex align-items-center">
            <div 
              style={{ 
                width: '50px', 
                height: '50px', 
                borderRadius: '50%', 
                backgroundColor: 'rgba(244, 63, 0, 0.1)', 
                color: 'var(--primary)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '20px', 
                fontWeight: '600', 
                marginRight: '15px', 
                cursor: 'pointer', 
                overflow: 'hidden', 
                position: 'relative',
                border: '2px solid var(--primary)',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.querySelector('.upload-overlay').style.opacity = '1';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.querySelector('.upload-overlay').style.opacity = '0';
              }}
              onClick={() => profilePhotoInputRef.current?.click()}
              title="Change Photo"
            >
              {photoUrl ? (
                <img src={photoUrl} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                profile?.firstName?.charAt(0) || 'U'
              )}
              <div className="upload-overlay" style={{ position: 'absolute', bottom: '0', width: '100%', height: '40%', backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: 0, transition: 'opacity 0.2s' }}>
                <i className="fa fa-camera" style={{ fontSize: '10px', color: '#fff' }}></i>
              </div>
              <input type="file" ref={profilePhotoInputRef} style={{ display: 'none' }} onChange={handleProfilePhotoUpload} accept="image/*" />
            </div>
            <div>
              <h5 className="mb-0" style={{ fontWeight: '700', color: 'var(--text-main)', fontSize: '1.1rem' }}>
                {profile?.firstName} {profile?.lastName}
              </h5>
              <div className="d-flex align-items-center" style={{ gap: '8px', fontSize: '0.8rem', marginTop: '2px' }}>
                <span className="text-muted">@{profile?.user?.username}</span>
                <span style={{ color: 'var(--border)' }}>|</span> 
                <span style={{ color: 'var(--primary)', fontWeight: '600' }}>ID: #{profile?.id}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          {/* Left Column: Personal & KYC Details Stacked */}
          <div className="col-lg-7">
            {/* Personal Details */}
            <div className="hover-card animate-slide-up delay-1" style={{ padding: '12px 15px', marginBottom: '15px', borderRadius: 'var(--radius-md)' }}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="mb-0" style={{ fontWeight: '700', fontSize: '0.95rem' }}>Personal Details</h6>
                <button 
                  className="btn btn-sm"
                  style={{ 
                    padding: '2px 10px', 
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    border: isEditingPersonal ? '1px solid var(--border)' : '1px solid var(--primary)',
                    color: isEditingPersonal ? 'var(--text-muted)' : 'var(--primary)',
                    backgroundColor: isEditingPersonal ? 'var(--surface)' : 'transparent',
                  }} 
                  onClick={() => setIsEditingPersonal(!isEditingPersonal)}
                >
                  {isEditingPersonal ? 'Cancel' : 'Edit'}
                </button>
              </div>

              {isEditingPersonal ? (
                <form onSubmit={handleUpdateProfile} className="animate-fade-in">
                  <div className="row g-1">
                    <div className="col-md-6 mb-1">
                      <label style={labelStyle}>First Name</label>
                      <input type="text" className="modern-input" style={compactInputStyle} value={editForm.firstName} onChange={(e) => setEditForm({...editForm, firstName: e.target.value})} required />
                    </div>
                    <div className="col-md-6 mb-1">
                      <label style={labelStyle}>Last Name</label>
                      <input type="text" className="modern-input" style={compactInputStyle} value={editForm.lastName} onChange={(e) => setEditForm({...editForm, lastName: e.target.value})} required />
                    </div>
                    <div className="col-md-6 mb-1">
                      <label style={labelStyle}>Email</label>
                      <input type="email" className="modern-input" style={compactInputStyle} value={editForm.email} onChange={(e) => setEditForm({...editForm, email: e.target.value})} required />
                    </div>
                    <div className="col-md-6 mb-1">
                      <label style={labelStyle}>Phone</label>
                      <input type="text" className="modern-input" style={compactInputStyle} value={editForm.phone} onChange={(e) => setEditForm({...editForm, phone: e.target.value})} required />
                    </div>
                    <div className="col-md-6 mb-1">
                      <label style={labelStyle}>Income (₹)</label>
                      <input type="number" className="modern-input" style={compactInputStyle} value={editForm.income} onChange={(e) => setEditForm({...editForm, income: e.target.value})} placeholder="0" />
                    </div>
                    <div className="col-md-6 d-flex align-items-end mb-1 mt-1">
                      <button type="submit" className="btn-primary-modern py-1 w-100" style={{ fontSize: '0.8rem', minHeight: '30px' }}>Save</button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="row g-1 animate-fade-in mt-1">
                  <div className="col-md-6 mb-1">
                    <label style={labelStyle}>Email</label>
                    <div style={valueStyle}>
                      <i className="fa fa-envelope text-muted mr-1" style={{ fontSize: '11px' }}></i>
                      <span className="text-truncate">{profile?.email || <span className="text-muted font-italic">Not provided</span>}</span>
                    </div>
                  </div>
                  <div className="col-md-6 mb-1">
                    <label style={labelStyle}>Phone</label>
                    <div style={valueStyle}>
                      <i className="fa fa-phone text-muted mr-1" style={{ fontSize: '11px' }}></i>
                      {profile?.phone || <span className="text-muted font-italic">Not provided</span>}
                    </div>
                  </div>
                  <div className="col-md-6">
                    <label style={labelStyle}>Income</label>
                    <div style={valueStyle}>
                      <i className="fa fa-money text-muted mr-1" style={{ fontSize: '11px' }}></i>
                      {profile?.income ? `₹${Number(profile.income).toLocaleString()}` : <span className="text-muted font-italic">N/A</span>}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* KYC Details */}
            <div className="hover-card animate-slide-up delay-2" style={{ padding: '12px 15px', marginBottom: '15px', borderRadius: 'var(--radius-md)' }}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="mb-0" style={{ fontWeight: '700', fontSize: '0.95rem' }}>KYC Details</h6>
                <button 
                  className="btn btn-sm"
                  style={{ 
                    padding: '2px 10px', 
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    border: isEditingKyc ? '1px solid var(--border)' : '1px solid var(--primary)',
                    color: isEditingKyc ? 'var(--text-muted)' : 'var(--primary)',
                    backgroundColor: isEditingKyc ? 'var(--surface)' : 'transparent',
                  }} 
                  onClick={() => setIsEditingKyc(!isEditingKyc)}
                >
                  {isEditingKyc ? 'Cancel' : 'Edit'}
                </button>
              </div>

              {isEditingKyc ? (
                <form onSubmit={handleUpdateProfile} className="animate-fade-in">
                  <div className="row g-1">
                    <div className="col-md-5 mb-1">
                      <label style={labelStyle}>PAN</label>
                      <input type="text" className="modern-input" style={compactInputStyle} value={editForm.panCardNumber} onChange={(e) => setEditForm({...editForm, panCardNumber: e.target.value.toUpperCase()})} placeholder="ABCDE1234F" />
                    </div>
                    <div className="col-md-5 mb-1">
                      <label style={labelStyle}>Aadhaar</label>
                      <input type="text" className="modern-input" style={compactInputStyle} value={editForm.aadhaarCardNumber} onChange={(e) => setEditForm({...editForm, aadhaarCardNumber: e.target.value.replace(/[^0-9]/g, '')})} placeholder="123456789012" />
                    </div>
                    <div className="col-md-2 d-flex align-items-end mb-1 mt-1">
                      <button type="submit" className="btn-primary-modern py-1 w-100 px-1" style={{ fontSize: '0.75rem', minHeight: '30px' }}>Save</button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="row g-1 animate-fade-in mt-1">
                  <div className="col-md-6 mb-1">
                    <label style={labelStyle}>PAN</label>
                    <div style={valueStyle}>
                      <i className="fa fa-id-card text-muted mr-1" style={{ fontSize: '11px' }}></i>
                      {profile?.panCardNumber || <span className="text-muted font-italic">N/A</span>}
                    </div>
                  </div>
                  <div className="col-md-6 mb-1">
                    <label style={labelStyle}>Aadhaar</label>
                    <div style={valueStyle}>
                      <i className="fa fa-id-card-o text-muted mr-1" style={{ fontSize: '11px' }}></i>
                      {profile?.aadhaarCardNumber || <span className="text-muted font-italic">N/A</span>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Bank Accounts */}
          <div className="col-lg-5">
            <div className="hover-card animate-slide-up delay-3" style={{ padding: '12px 15px', borderRadius: 'var(--radius-md)', height: '100%', display: 'flex', flexDirection: 'column' }}>
              <h6 className="mb-2" style={{ fontWeight: '700', fontSize: '0.95rem' }}>Bank Accounts</h6>
              
              <div className="flex-grow-1 mb-2">
                {bankAccounts.length === 0 ? (
                  <div className="text-center py-2" style={{ backgroundColor: 'var(--background)', borderRadius: 'var(--radius-sm)', border: '1px dashed var(--border)' }}>
                    <p className="text-muted mb-0" style={{ fontSize: '0.8rem' }}>No accounts linked</p>
                  </div>
                ) : (
                  <div>
                    {bankAccounts.map((account) => (
                      <div key={account.id} className="d-flex align-items-center p-2 mb-2" style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--surface)', position: 'relative' }}>
                        {account.primary && (
                          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '3px', backgroundColor: 'var(--success)', borderRadius: '4px 0 0 4px' }}></div>
                        )}
                        <div style={{ width: '24px', height: '24px', borderRadius: '4px', backgroundColor: 'rgba(244, 63, 0, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '8px' }}>
                          <i className="fa fa-building" style={{ color: 'var(--primary)', fontSize: '10px' }}></i>
                        </div>
                        <div className="flex-grow-1">
                          <strong style={{ fontSize: '0.8rem', display: 'block', lineHeight: '1.1' }}>{account.bankName}</strong>
                          <span className="text-muted" style={{ fontSize: '0.7rem' }}>••{account.accountNumber.slice(-4)} | {account.ifscCode}</span>
                        </div>
                        {account.primary && (
                          <span style={{ color: 'var(--success)', fontSize: '0.55rem', fontWeight: '700', padding: '1px 4px', backgroundColor: 'rgba(5, 150, 105, 0.1)', borderRadius: '8px' }}>PRI</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ backgroundColor: 'var(--background)', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                <h6 className="mb-1" style={{ fontWeight: '600', fontSize: '0.8rem' }}>
                  <i className="fa fa-plus-circle mr-1 text-primary"></i> Add Account
                </h6>
                <form onSubmit={handleAddBank}>
                  <input type="text" placeholder="Bank Name" required className="modern-input mb-1" style={compactInputStyle} value={bankForm.bankName} onChange={e => setBankForm({...bankForm, bankName: e.target.value})} />
                  <input type="text" placeholder="Account No" required className="modern-input mb-1" style={compactInputStyle} value={bankForm.accountNumber} onChange={e => setBankForm({...bankForm, accountNumber: e.target.value})} />
                  <input type="text" placeholder="IFSC" required className="modern-input mb-1" style={compactInputStyle} value={bankForm.ifscCode} onChange={e => setBankForm({...bankForm, ifscCode: e.target.value})} />
                  <button type="submit" className="btn-primary-modern py-1 w-100" style={{ fontSize: '0.8rem', padding: '4px', minHeight: '30px' }}>Link Account</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
