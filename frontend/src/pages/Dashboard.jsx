import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';

function Dashboard({ auth, setAuth }) {
  const navigate = useNavigate();
  const [labs, setLabs] = useState([]);
  const [selectedLab, setSelectedLab] = useState(null);
  const [labItems, setLabItems] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [damageReports, setDamageReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🚨 DAMAGE REPORTS - Teacher/Admin only
  useEffect(() => {
    if (['admin', 'teacher'].includes(auth?.user?.role)) {
      axios.get(`${API_BASE_URL}/api/damage-reports`, {
        headers: { Authorization: `Bearer ${auth.token}` }
      }).then(res => {
        setDamageReports(res.data);
      }).catch(err => console.error('Damage reports error:', err));
    }
  }, [auth]);

  // Load labs
  useEffect(() => {
    if (auth?.token) {
      axios.get(`${API_BASE_URL}/api/labs`, {
        headers: { Authorization: `Bearer ${auth.token}` }
      }).then(res => {
        setLabs(res.data);
        setLoading(false);
        if (res.data.length > 0) setSelectedLab(res.data[0]);
      }).catch(err => {
        console.error('Labs error:', err);
        setLoading(false);
      });
    }
  }, [auth]);

  // Load lab items
  useEffect(() => {
    if (selectedLab && auth?.token) {
      axios.get(`${API_BASE_URL}/api/labs/${selectedLab.id}/items`, {
        headers: { Authorization: `Bearer ${auth.token}` }
      }).then(res => {
        setLabItems(res.data);
      }).catch(err => console.error('Items error:', err));
    }
  }, [selectedLab, auth]);

  // Load bookings (Admin/Teacher)
  useEffect(() => {
    if (['admin', 'teacher'].includes(auth?.user?.role) && auth?.token) {
      axios.get(`${API_BASE_URL}/api/bookings`, {
        headers: { Authorization: `Bearer ${auth.token}` }
      }).then(res => {
        setBookings(res.data);
      }).catch(err => console.error('Bookings error:', err));
    }
  }, [auth]);

  const handleLogout = () => {
    setAuth(null);
    navigate('/login');
  };

  if (loading) {
    return <div className="text-center p-5"><div className="spinner-border"/> Loading...</div>;
  }

  return (
    <div className="container-fluid p-4">
      <div className="row">
        {/* Sidebar */}
        <div className="col-md-3">
          <div className="card sticky-top" style={{top: '20px'}}>
            <div className="card-header">
              <h5>🏫 Lab Inventory</h5>
              <div className={`badge fs-6 mt-1 ${auth.user.role === 'admin' ? 'bg-danger' : auth.user.role === 'teacher' ? 'bg-warning' : 'bg-success'}`}>
                {auth.user.role.toUpperCase()}
              </div>
            </div>
            <ul className="list-group list-group-flush">
              <li className="list-group-item d-flex justify-content-between">
                Chemistry Lab
                // In your Dashboard.jsx - ADD THIS BUTTON (anywhere in Chemistry section)
<div className="mb-6 p-4 bg-green-50 border-2 border-green-200 rounded-xl">
  <h3 className="font-bold text-lg mb-3 flex items-center">
    🔍 <span className="ml-2">QR Scanner</span>
  </h3>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
    <div className="bg-white p-4 rounded-lg shadow">
      <h4 className="font-semibold mb-2">📱 Mobile Workflow</h4>
      <ol className="text-sm space-y-1 text-gray-700">
        <li>📷 Phone Camera → Scan QR sticker</li>
        <li>📋 Copy ID number (ex: "5")</li>
        <li>⌨️ Paste below → Borrow!</li>
      </ol>
    </div>
    <div>
      <input 
        type="number" 
        className="form-control w-full px-4 py-3 border rounded-lg mb-3" 
        placeholder="Paste Item ID (ex: 5)"
        id="quickScanInput"
      />
      <button 
        className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-6 rounded-xl font-bold hover:shadow-lg"
        onClick={() => {
          const itemId = document.getElementById('quickScanInput').value;
          if (itemId) {
            fetch('http://192.168.0.108:5000/borrow', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({ item_id: parseInt(itemId) })
            }).then(res => res.json()).then(data => {
              if (data.success) alert(`✅ Borrowed Item #${itemId}!`);
              else alert(`❌ ${data.error}`);
              // Refresh page to update inventory
              window.location.reload();
            });
          }
        }}
      >
        🚀 Borrow Item
      </button>
    </div>
  </div>
  💡 <strong>Sample QR:</strong> <code>LAB:Chemistry|ITEM:Microscope|ID:5|QTY:3/10</code>
</div>

                <span className="badge bg-primary">{labItems.filter(i => i.lab_id === 1).length}</span>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                Physics Lab  
                <span className="badge bg-primary">{labItems.filter(i => i.lab_id === 2).length}</span>
              </li>
            </ul>
            <div className="card-footer">
              <button className="btn btn-outline-danger w-100" onClick={handleLogout}>
                🚪 Logout
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="col-md-9">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>📋 Dashboard</h2>
            <div className="text-muted">
              Welcome, <strong>{auth.user.name}</strong>
            </div>
          </div>

          {/* Lab Selector */}
          <div className="card mb-4">
            <div className="card-body">
              <label className="form-label">Select Lab:</label>
              <select 
                className="form-select" 
                value={selectedLab?.id || ''}
                onChange={(e) => setSelectedLab(labs.find(l => l.id == e.target.value))}
              >
                {labs.map(lab => (
                  <option key={lab.id} value={lab.id}>{lab.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Lab Items */}
          <div className="card mb-4">
            <div className="card-header">
              🧪 Lab Items ({labItems.length})
            </div>
            <div className="card-body">
              <div className="row">
                {labItems.map(item => (
                  <div key={item.id} className="col-md-4 mb-3">
                    <div className="card h-100">
                      <div className="card-body">
                        <h6 className="card-title">{item.name}</h6>
                        <p className="card-text small">{item.category || 'Equipment'}</p>
                        <div className="progress" style={{height: '6px'}}>
                          <div 
                            className="progress-bar" 
                            style={{width: `${(item.available/item.quantity)*100}%`}}
                            role="progressbar"
                          />
                        </div>
                        <div className="small text-muted">
                          {item.available}/{item.quantity} available
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Role-Based Sections */}
          
          {/* 👨‍🏫 TEACHER/ADMIN: Damage Reports */}
          {['admin', 'teacher'].includes(auth.user.role) && (
            <div className="card mb-4">
              <div className="card-header d-flex justify-content-between">
                🚨 Damage Reports 
                <span className="badge bg-danger">{damageReports.length}</span>
              </div>
              <div className="card-body p-0">
                {damageReports.length === 0 ? (
                  <div className="p-3 text-muted text-center">
                    No damage reports yet
                  </div>
                ) : (
                  damageReports.map(report => (
                    <div key={report.id} className="p-3 border-bottom">
                      <div className="d-flex justify-content-between">
                        <strong>{report.item_name}</strong>
                        <span className="badge bg-secondary">{report.student_name}</span>
                      </div>
                      <div className="small text-muted">{report.description}</div>
                      <div className="small text-black-50">
                        {new Date(report.created_at).toLocaleString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 👨‍🏫 TEACHER/ADMIN: Recent Bookings */}
          {['admin', 'teacher'].includes(auth.user.role) && (
            <div className="card">
              <div className="card-header">
                📚 Recent Bookings ({bookings.length})
              </div>
              <div className="card-body p-0">
                {bookings.slice(0, 5).map(booking => (
                  <div key={booking.id} className="p-3 border-bottom">
                    <div className="d-flex justify-content-between">
                      <span>{booking.item_name} - {booking.action}</span>
                      <small className="text-muted">{booking.user_name}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
