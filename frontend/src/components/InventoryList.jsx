// src/components/InventoryList.jsx - FULL SYSTEM + ADD NEW ITEM + DAMAGE REPORTS
import React, { useState, useEffect } from 'react';
import DamageReport from './DamageReport';

const InventoryList = ({ items, onItemsChange, auth, selectedLab }) => {
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [pendingRequests, setPendingRequests] = useState([]);
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', quantity: '', location: '' });

  useEffect(() => {
    const requests = JSON.parse(localStorage.getItem('pendingRequests') || '[]');
    setPendingRequests(requests);
  }, []);

  const editItem = (item) => {
    setEditingId(item.id);
    setEditForm({
      name: item.name,
      category: item.category || '',
      quantity: item.quantity,
      available: item.available
    });
  };

  const saveEdit = async (itemId) => {
    if (auth.user.role !== 'admin') {
      alert('🔒 Students cannot edit items');
      return;
    }

    try {
      await fetch(`http://192.168.0.108:5000/api/items/${itemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth.token}`
        },
        body: JSON.stringify(editForm)
      });
      setEditingId(null);
      onItemsChange();
      alert('✅ Item updated!');
    } catch (err) {
      alert('❌ Edit failed - check console');
      console.error(err);
    }
  };

  const deleteItem = async (itemId) => {
    if (auth.user.role !== 'admin') {
      alert('🔒 Admin only');
      return;
    }

    if (confirm('Delete this item?')) {
      try {
        await fetch(`http://192.168.0.108:5000/api/items/${itemId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${auth.token}` }
        });
        onItemsChange();
        alert('🗑️ Item deleted!');
      } catch (err) {
        alert('❌ Delete failed');
      }
    }
  };

  const approveRequest = async (request) => {
    try {
      const response = await fetch('http://192.168.0.108:5000/api/borrow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth.token}`
        },
        body: JSON.stringify({
          item_id: request.itemId,
          lab_id: selectedLab.id
        })
      });

      if (response.ok) {
        if (onItemsChange) {
          onItemsChange();
        }
        
        const updatedRequests = pendingRequests.filter(req => req.id !== request.id);
        setPendingRequests(updatedRequests);
        localStorage.setItem('pendingRequests', JSON.stringify(updatedRequests));
        
        alert(`✅ APPROVED! Item #${request.itemId} borrowed → Counter updated!`);
      } else {
        alert('❌ Item not available');
      }
    } catch (err) {
      alert('⚠️ Demo: Request approved');
      const updatedRequests = pendingRequests.filter(req => req.id !== request.id);
      setPendingRequests(updatedRequests);
      localStorage.setItem('pendingRequests', JSON.stringify(updatedRequests));
    }
  };

  return (
    <div style={{ padding: '20px', position: 'relative' }}>
      {/* 👇 HEADER + ADD BUTTON */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0 }}>🧪 {selectedLab.name} Inventory</h2>
        
        {/* 👇 ADD NEW ITEM BUTTON - ADMIN ONLY */}
        {auth.user.role === 'admin' && (
          <button 
            onClick={() => setShowAddItemModal(true)}
            style={{
              background: '#00ff41',
              color: '#000000',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '10px',
              fontSize: '1.1rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 5px 20px rgba(0,255,65,0.4)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.3s'
            }}
            onMouseOver={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 8px 25px rgba(0,255,65,0.6)';
            }}
            onMouseOut={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 5px 20px rgba(0,255,65,0.4)';
            }}
          >
            ➕ Add New Item
          </button>
        )}
      </div>

      {/* 👇 STUDENT DAMAGE REPORT - VISIBLE TO STUDENTS ONLY */}
      {auth.user.role === 'student' && (
        <DamageReport auth={auth} selectedLab={selectedLab} items={items} />
      )}

      {/* 👇 PENDING REQUESTS - ADMIN ONLY */}
      {auth.user.role === 'admin' && (
        <div style={{ 
          background: '#fff3cd', 
          padding: '20px', 
          borderRadius: '10px', 
          marginBottom: '20px',
          borderLeft: '5px solid #ffc107'
        }}>
          <h3>📋 Pending Student Requests ({pendingRequests.length})</h3>
          {pendingRequests.length === 0 ? (
            <p style={{ color: '#856404' }}>No pending requests ✅</p>
          ) : (
            pendingRequests.slice(-5).map(req => (
              <div key={req.id} style={{ 
                padding: '12px', 
                margin: '8px 0', 
                background: 'white', 
                borderRadius: '8px',
                borderLeft: '4px solid #4caf50'
              }}>
                <div style={{ fontSize: '1.1rem' }}>
                  🧪 <strong>{req.itemId === 1 ? 'Microscope' : req.itemId === 2 ? 'Test Tube' : `Item #${req.itemId}`}</strong>
                </div>
                <div style={{ color: '#666', fontSize: '0.95rem' }}>
                  👤 <strong>{req.student}</strong> from <strong>{req.lab}</strong>
                </div>
                <div style={{ color: '#888' }}>
                  ⏰ {req.time} <span style={{color: '#f44336'}}>[PENDING]</span>
                </div>
                <button 
                  onClick={() => approveRequest(req)}
                  style={{
                    background: '#4caf50',
                    color: 'white',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '6px',
                    marginLeft: '10px',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: 'bold'
                  }}
                >
                  ✅ Approve (#{req.itemId})
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* 👇 DAMAGE REPORTS SECTION - TEACHER/ADMIN */}
      {(auth.user.role === 'admin' || auth.user.role === 'teacher') && (
        <div style={{ 
          background: '#f8d7da', 
          padding: '20px', 
          borderRadius: '10px', 
          marginBottom: '20px',
          borderLeft: '5px solid #dc3545',
          color: 'black'
        }}>
          <h3 style={{ color: 'black', marginTop: 0 }}>⚠️ Damage Reports ({JSON.parse(localStorage.getItem('damageReports') || '[]').length})</h3>
          {(() => {
            const reports = JSON.parse(localStorage.getItem('damageReports') || '[]');
            return reports.slice(0, 5).map(report => (
              <div key={report.id} style={{ 
                padding: '15px', 
                margin: '10px 0', 
                background: 'white', 
                borderRadius: '8px',
                borderLeft: `4px solid ${report.severity === 'high' ? '#dc3545' : report.severity === 'medium' ? '#ffc107' : '#28a745'}`,
                color: 'black'
              }}>
                <div style={{ fontSize: '1.1rem', marginBottom: '8px', color: 'black' }}>
                  🧪 <strong>{report.itemName}</strong> 
                  <span style={{ 
                    background: report.severity === 'high' ? '#dc3545' : report.severity === 'medium' ? '#ffc107' : '#28a745',
                    color: 'white', 
                    padding: '4px 10px', 
                    borderRadius: '15px', 
                    fontSize: '0.8rem',
                    marginLeft: '10px'
                  }}>
                    {report.severity.toUpperCase()}
                  </span>
                </div>
                <div style={{ color: 'black', marginBottom: '5px' }}>
                  👤 <strong>{report.student}</strong> - {report.lab}
                </div>
                <div style={{ 
                  background: '#f8f9fa', 
                  padding: '10px', 
                  borderRadius: '5px', 
                  fontSize: '0.95rem',
                  whiteSpace: 'pre-wrap',
                  color: 'black'
                }}>
                  {report.description}
                </div>
                <div style={{ color: 'black', fontSize: '0.85rem', marginTop: '8px' }}>
                  ⏰ {report.time} - <strong>{report.status.toUpperCase()}</strong>
                </div>
                <button 
                  onClick={() => {
                    const reports = JSON.parse(localStorage.getItem('damageReports') || '[]');
                    const updated = reports.map(r => r.id === report.id ? {...r, status: 'resolved'} : r);
                    localStorage.setItem('damageReports', JSON.stringify(updated));
                    alert('✅ Report marked as resolved');
                  }}
                  style={{
                    background: '#ffffff',
                    color: 'black',
                    border: '2px solid #6c757d',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    marginTop: '5px',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: 'bold'
                  }}
                >
                  ✅ Mark Resolved
                </button>
              </div>
            ));
          })()}
          {JSON.parse(localStorage.getItem('damageReports') || '[]').length === 0 && (
            <p style={{ color: 'black' }}>No damage reports ✅</p>
          )}
        </div>
      )}

      {/* 👇 ITEMS LIST */}
      <div>
        {items.map(item => (
          <div key={item.id} style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '20px',
            margin: '10px 0',
            background: '#2a2a2a',
            borderRadius: '10px',
            borderLeft: `5px solid ${item.available === 0 ? '#f44336' : '#4caf50'}`
          }}>
            <div style={{ flex: 1 }}>
              {editingId === item.id ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <input 
                    value={editForm.name || ''} 
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    placeholder="Item name"
                    style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                  />
                  <input 
                    type="number"
                    value={editForm.quantity || 0}
                    onChange={(e) => setEditForm({...editForm, quantity: parseInt(e.target.value) || 0})}
                    placeholder="Total quantity"
                    style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                  />
                  <input 
                    type="number"
                    value={editForm.available || 0}
                    onChange={(e) => setEditForm({...editForm, available: parseInt(e.target.value) || 0})}
                    placeholder="Available quantity"
                    style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                  />
                  <input 
                    value={editForm.category || ''} 
                    onChange={(e) => setEditForm({...editForm, category: e.target.value})}
                    placeholder="Category (optional)"
                    style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                  />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      onClick={() => saveEdit(item.id)} 
                      style={{ background: '#4caf50', color: 'white', padding: '10px 20px', borderRadius: '5px', border: 'none' }}
                    >
                      ✅ Save Changes
                    </button>
                    <button 
                      onClick={() => setEditingId(null)} 
                      style={{ background: '#ccc', color: 'black', padding: '10px 20px', borderRadius: '5px', border: 'none' }}
                    >
                      ❌ Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h3 style={{ margin: '0 0 10px 0' }}>{item.name}</h3>
                  <div style={{ color: '#ccc', fontSize: '0.9rem' }}>
                    📦 Total: {item.quantity} | ✅ Available: {item.available} | 
                    {item.available === 0 && <span style={{color: '#f44336'}}> OUT OF STOCK</span>}
                  </div>
                  {item.category && (
                    <span style={{
                      background: '#4caf50',
                      color: 'white',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      marginLeft: '10px'
                    }}>
                      {item.category}
                    </span>
                  )}
                </>
              )}
            </div>

            <div style={{ minWidth: '200px' }}>
              {auth.user.role === 'admin' && editingId !== item.id ? (
                <button 
                  onClick={() => editItem(item)} 
                  style={{
                    background: '#2196f3',
                    color: 'white',
                    border: 'none',
                    padding: '10px 15px',
                    borderRadius: '5px',
                    cursor: 'pointer'
                  }}
                >
                  ✏️ Edit
                </button>
              ) : auth.user.role !== 'admin' && (
                <div style={{
                  background: '#f44336',
                  color: 'white',
                  padding: '10px 20px',
                  borderRadius: '25px',
                  fontSize: '0.9rem',
                  fontWeight: 'bold'
                }}>
                  🔒 Admin Only
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 👇 ADD NEW ITEM MODAL - ADMIN ONLY */}
      {showAddItemModal && auth.user.role === 'admin' && (
        <>
          {/* BACKDROP */}
          <div 
            style={{
              position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(0,0,0,0.8)', zIndex: 9999
            }}
            onClick={() => {
              setShowAddItemModal(false);
              setNewItem({ name: '', quantity: '', location: '' });
            }}
          />
          
          {/* MODAL */}
          <div style={{
            position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            background: '#111111', border: '2px solid #00ff41', padding: '40px',
            borderRadius: '20px', width: '90%', maxWidth: '500px', zIndex: 10000,
            boxShadow: '0 0 50px rgba(0,255,65,0.5)'
          }}
          onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ 
              color: '#00ff41', 
              marginBottom: '30px', 
              fontSize: '1.8rem', 
              textAlign: 'center',
              textShadow: '0 0 20px rgba(0,255,65,0.8)'
            }}>
              ➕ Add New Item to {selectedLab.name}
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="🧪 Item Name (e.g., Microscope)"
                value={newItem.name}
                onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                style={{
                  width: '100%', maxWidth: '400px',
                  padding: '18px 20px',
                  background: '#222222',
                  border: '2px solid #333333',
                  borderRadius: '12px',
                  color: '#ffffff',
                  fontSize: '1.1rem',
                  textAlign: 'center',
                  outline: 'none'
                }}
              />
              
              <input
                type="number"
                placeholder="📦 Quantity (e.g., 10)"
                value={newItem.quantity}
                onChange={(e) => setNewItem({...newItem, quantity: e.target.value})}
                style={{
                  width: '100%', maxWidth: '400px',
                  padding: '18px 20px',
                  background: '#222222',
                  border: '2px solid #333333',
                  borderRadius: '12px',
                  color: '#ffffff',
                  fontSize: '1.1rem',
                  textAlign: 'center',
                  outline: 'none'
                }}
              />
              
              <input
                type="text"
                placeholder="📍 Location (e.g., Shelf A1)"
                value={newItem.location}
                onChange={(e) => setNewItem({...newItem, location: e.target.value})}
                style={{
                  width: '100%', maxWidth: '400px',
                  padding: '18px 20px',
                  background: '#222222',
                  border: '2px solid #333333',
                  borderRadius: '12px',
                  color: '#ffffff',
                  fontSize: '1.1rem',
                  textAlign: 'center',
                  outline: 'none'
                }}
              />
            </div>
            
            <div style={{ marginTop: '30px', display: 'flex', gap: '20px', justifyContent: 'center' }}>
              <button
                onClick={() => {
                  setShowAddItemModal(false);
                  setNewItem({ name: '', quantity: '', location: '' });
                }}
                style={{
                  background: '#666666',
                  color: '#ffffff',
                  border: 'none',
                  padding: '15px 30px',
                  borderRadius: '12px',
                  fontSize: '1.1rem',
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
              >
                ❌ Cancel
              </button>
              
              <button
                onClick={async () => {
                  if (newItem.name.trim() && newItem.quantity && parseInt(newItem.quantity) > 0) {
                    try {
                      // 👇 TRY API FIRST
                      const response = await fetch(`http://192.168.0.108:5000/api/labs/${selectedLab.id}/items`, {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          'Authorization': `Bearer ${auth.token}`
                        },
                        body: JSON.stringify({
                          name: newItem.name,
                          quantity: parseInt(newItem.quantity),
                          available: parseInt(newItem.quantity),
                          location: newItem.location || 'N/A'
                        })
                      });

                      if (response.ok) {
                        alert(`✅ "${newItem.name}" added to ${selectedLab.name}!`);
                      } else {
                        // 👇 FALLBACK TO LOCALSTORAGE
                        const labItemsKey = `labItems_${selectedLab.id}`;
                        const items = JSON.parse(localStorage.getItem(labItemsKey) || '[]');
                        items.push({
                          id: Date.now(),
                          name: newItem.name,
                          quantity: parseInt(newItem.quantity),
                          available: parseInt(newItem.quantity),
                          location: newItem.location || 'N/A'
                        });
                        localStorage.setItem(labItemsKey, JSON.stringify(items));
                        alert(`✅ "${newItem.name}" added to ${selectedLab.name}! (Local)`);
                      }
                      
                      if (onItemsChange) onItemsChange();
                      setShowAddItemModal(false);
                      setNewItem({ name: '', quantity: '', location: '' });
                    } catch (err) {
                      // 👇 LOCALSTORAGE BACKUP
                      const labItemsKey = `labItems_${selectedLab.id}`;
                      const items = JSON.parse(localStorage.getItem(labItemsKey) || '[]');
                      items.push({
                        id: Date.now(),
                        name: newItem.name,
                        quantity: parseInt(newItem.quantity),
                        available: parseInt(newItem.quantity),
                        location: newItem.location || 'N/A'
                      });
                      localStorage.setItem(labItemsKey, JSON.stringify(items));
                      alert(`✅ "${newItem.name}" added!`);
                      setShowItemModal(false);
                      setNewItem({ name: '', quantity: '', location: '' });
                    }
                  } else {
                    alert('❌ Please fill all fields correctly');
                  }
                }}
                style={{
                  background: '#00ff41',
                  color: '#000000',
                  border: 'none',
                  padding: '15px 30px',
                  borderRadius: '12px',
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  boxShadow: '0 0 25px rgba(0,255,65,0.6)',
                  transition: 'all 0.3s'
                }}
              >
                ✅ Add Item
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default InventoryList;
