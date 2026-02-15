// src/components/DamageReport.jsx - STUDENT DAMAGE REPORT FORM
import React, { useState } from 'react';

const DamageReport = ({ auth, selectedLab, items }) => {
  const [description, setDescription] = useState('');
  const [selectedItem, setSelectedItem] = useState('');
  const [severity, setSeverity] = useState('medium');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitReport = async () => {
    if (!selectedItem || !description.trim()) {
      alert('❌ Please select item and describe damage');
      return;
    }

    setIsSubmitting(true);
    
    // Store report in localStorage (Admin will see it)
    const reports = JSON.parse(localStorage.getItem('damageReports') || '[]');
    const newReport = {
      id: Date.now(),
      itemId: parseInt(selectedItem),
      itemName: items.find(item => item.id == selectedItem)?.name || 'Unknown',
      student: auth.user.username,
      lab: selectedLab.name,
      description,
      severity,
      time: new Date().toLocaleString('en-IN'),
      status: 'open'
    };
    
    reports.unshift(newReport); // Add to top
    localStorage.setItem('damageReports', JSON.stringify(reports.slice(0, 50))); // Keep last 50
    
    setDescription('');
    setSelectedItem('');
    setSeverity('medium');
    
    alert(`✅ Damage report submitted!\n\n🧪 ${newReport.itemName}\n⚠️ ${severity.toUpperCase()}\n👤 ${auth.user.username}\n\nAdmin notified!`);
    setIsSubmitting(false);
  };

  // Show only for students
  if (auth.user.role !== 'student') return null;

  return (
    <div style={{
      background: 'linear-gradient(135deg, #ff6b6b, #ee5a52)',
      padding: '25px',
      borderRadius: '15px',
      margin: '20px 0',
      boxShadow: '0 10px 30px rgba(255,107,107,0.3)'
    }}>
      <h3 style={{ color: 'white', margin: '0 0 20px 0', textAlign: 'center' }}>
        ⚠️ Report Equipment Damage
      </h3>
      
      <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <select 
  value={selectedItem} 
  onChange={(e) => setSelectedItem(e.target.value)}
  disabled={isSubmitting}
  style={{
    padding: '12px 15px',
    borderRadius: '8px',
    border: 'none',
    background: 'rgba(255,255,255,0.9)',
    minWidth: '200px',
    fontSize: '1rem',
    color: 'black'          // 👈 BLACK TEXT
  }}
>
  <option value="" style={{ color: 'black' }}>Select damaged item</option>
  {items.map(item => (
    <option key={item.id} value={item.id} style={{ color: 'black' }}>
      🧪 {item.name} ({item.available} available)
    </option>
  ))}
</select>

<select 
  value={severity} 
  onChange={(e) => setSeverity(e.target.value)}
  disabled={isSubmitting}
  style={{
    padding: '12px 15px',
    borderRadius: '8px',
    border: 'none',
    background: 'rgba(255,255,255,0.9)',
    fontSize: '1rem',
    color: 'black'          // 👈 BLACK TEXT
  }}
>
  <option value="low" style={{ color: 'black' }}>Low (minor scratch)</option>
  <option value="medium" style={{ color: 'black' }}>Medium (cracked/broken)</option>
  <option value="high" style={{ color: 'black' }}>High (unusable)</option>
</select>

        <select 
          value={severity} 
          onChange={(e) => setSeverity(e.target.value)}
          disabled={isSubmitting}
          style={{
            padding: '12px 15px',
            borderRadius: '8px',
            border: 'none',
            background: 'rgba(255,255,255,0.9)',
            fontSize: '1rem'
          }}
        >
          <option value="low">Low (minor scratch)</option>
          <option value="medium">Medium (cracked/broken)</option>
          <option value="high">High (unusable)</option>
        </select>
      </div>

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Describe the damage in detail... (cracked lens, broken stand, etc.)"
        disabled={isSubmitting}
        rows={4}
        style={{
          width: '100%',
          maxWidth: '500px',
          margin: '15px 0',
          padding: '15px',
          borderRadius: '10px',
          border: '2px solid rgba(255,255,255,0.3)',
          background: 'rgba(255,255,255,0.95)',
          fontSize: '1rem',
          fontFamily: 'monospace',
          resize: 'vertical'
        }}
      />

      <div style={{ textAlign: 'center' }}>
        <button 
          onClick={submitReport}
          disabled={isSubmitting || !selectedItem || !description.trim()}
          style={{
            background: isSubmitting ? '#ccc' : 'white',
            color: isSubmitting ? '#666' : '#ee5a52',
            border: 'none',
            padding: '15px 40px',
            borderRadius: '25px',
            fontSize: '1.2rem',
            fontWeight: 'bold',
            cursor: isSubmitting ? 'not-allowed' : 'pointer',
            boxShadow: '0 5px 15px rgba(0,0,0,0.2)',
            minWidth: '200px'
          }}
        >
          {isSubmitting ? '⏳ Submitting...' : '🚨 SUBMIT DAMAGE REPORT'}
        </button>
      </div>
    </div>
  );
};

export default DamageReport;
