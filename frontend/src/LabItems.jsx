import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

function LabItems({ auth, labId, onRefresh }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchItems();
  }, [labId]);

  const fetchItems = async () => {
    if (!labId || !auth?.token) return;
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/api/labs/${labId}/items`, {
        headers: { Authorization: `Bearer ${auth.token}` }
      });
      setItems(res.data);
    } catch (err) {
      console.error('Fetch items error:', err);
    } finally {
      setLoading(false);
    }
  };

  const reportDamage = async (itemId, itemName) => {
    const description = prompt(`🚨 Damage on "${itemName}"?\nDescribe the issue:`);
    if (!description?.trim()) return;

    try {
      await axios.post(`${API_BASE_URL}/api/items/${itemId}/damage`, 
        { description: description.trim() },
        { headers: { Authorization: `Bearer ${auth.token}` } }
      );
      alert('✅ Damage reported to Admin/Teacher!');
      fetchItems(); // Refresh list
      onRefresh?.(); // Notify parent
    } catch (error) {
      alert('❌ Report failed: ' + (error.response?.data?.error || 'Network error'));
    }
  };

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.category?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <div className="text-center p-5"><div className="spinner-border"/> Loading items...</div>;
  }

  return (
    <div>
      {/* Search */}
      <div className="mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="🔍 Search items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Items Grid */}
      <div className="row">
        {filteredItems.map(item => (
          <div key={item.id} className="col-md-6 col-lg-4 mb-4">
            <div className="card h-100 shadow-sm">
              <div className="card-body d-flex flex-column">
                <h6 className="card-title fw-bold">{item.name}</h6>
                {item.category && (
                  <span className="badge bg-secondary mb-2">{item.category}</span>
                )}
                
                {/* Stock Progress */}
                <div className="progress mb-2" style={{height: '8px'}}>
                  <div
                    className={`progress-bar ${item.available === 0 ? 'bg-danger' : 'bg-success'}`}
                    style={{ width: `${(item.available / item.quantity) * 100}%` }}
                    role="progressbar"
                  />
                </div>
                
                <div className="small mb-3">
                  <strong>{item.available}/{item.quantity}</strong> available
                  {item.available === 0 && <span className="text-danger ms-1">⚠️ OUT OF STOCK</span>}
                </div>

                {/* Role-based Actions */}
                <div className="mt-auto">
                  {auth.user?.role === 'student' && (
                    <>
                      <button className="btn btn-success btn-sm w-100 mb-2" disabled={item.available === 0}>
                        📤 Borrow
                      </button>
                      <button 
                        className="btn btn-warning btn-sm w-100"
                        onClick={() => reportDamage(item.id, item.name)}
                      >
                        🚨 Report Damage
                      </button>
                    </>
                  )}
                  
                  {auth.user?.role === 'admin' && (
                    <>
                      <button className="btn btn-primary btn-sm w-100 mb-1">✏️ Edit</button>
                      <button className="btn btn-outline-danger btn-sm w-100">🗑️ Delete</button>
                    </>
                  )}
                  
                  {auth.user?.role === 'teacher' && (
                    <div className="text-muted small text-center">👀 View Only</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-5">
          <h5>🧪 No items found</h5>
          <p className="text-muted">{search ? 'Try different search' : 'No items in this lab'}</p>
        </div>
      )}
    </div>
  );
}

export default LabItems;
