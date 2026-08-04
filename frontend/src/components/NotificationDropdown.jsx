import React, { useState, useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import api from '../api/axiosConfig';

export default function NotificationDropdown() {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const roles = JSON.parse(sessionStorage.getItem('roles') || '[]');
  const isCustomer = roles.includes('ROLE_CUSTOMER');

  useEffect(() => {
    if (!isCustomer) return;
    
    const fetchNotifications = async () => {
      try {
        const res = await api.get('/notifications');
        setNotifications(res.data);
      } catch (err) {
        console.error("Failed to fetch notifications", err);
      }
    };
    
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000); // refresh every minute
    return () => clearInterval(interval);
  }, [isCustomer]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  if (!isCustomer) return null;

  // Jackson serializes boolean isRead as 'read'
  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="notification-wrapper" ref={dropdownRef} style={{ position: 'relative', display: 'flex', alignItems: 'center', marginRight: '20px' }}>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        style={{ background: 'transparent', border: 'none', position: 'relative', padding: '0 10px', cursor: 'pointer' }}
      >
        <Bell size={24} color="white" />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: '-5px', right: '0', 
            background: '#f43f00', color: 'white', 
            borderRadius: '50%', padding: '2px 6px', 
            fontSize: '12px', fontWeight: 'bold'
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="glass-panel animate-slide-up" style={{
          position: 'absolute', top: '45px', right: '-10px', 
          width: '320px', maxHeight: '400px', overflowY: 'auto', 
          zIndex: 1000, padding: '15px', backgroundColor: 'white',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
        }}>
          <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
            <h6 className="mb-0" style={{ fontWeight: 'bold', color: '#333' }}>Notifications</h6>
            {unreadCount > 0 && (
              <button onClick={markAllAsRead} className="btn btn-sm btn-link" style={{ fontSize: '12px', padding: 0, color: '#f43f00' }}>
                Mark all read
              </button>
            )}
          </div>
          
          <div className="notification-list">
            {notifications.length === 0 ? (
              <p className="text-center text-muted my-4">No notifications</p>
            ) : (
              notifications.map(n => (
                <div 
                  key={n.id} 
                  onClick={() => { if (!n.read) markAsRead(n.id); }}
                  style={{ 
                    padding: '12px', marginBottom: '8px', 
                    borderRadius: '8px', cursor: n.read ? 'default' : 'pointer',
                    background: n.read ? '#f8f9fa' : '#fff3cd',
                    borderLeft: n.read ? 'none' : '4px solid #f43f00',
                    transition: 'all 0.2s'
                  }}
                >
                  <p className="mb-1" style={{ fontSize: '14px', color: '#333' }}>{n.message}</p>
                  <small className="text-muted" style={{ fontSize: '11px' }}>
                    {new Date(n.createdAt).toLocaleString()}
                  </small>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
