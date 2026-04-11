import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Settings = () => {
  const [settings, setSettings] = useState({
    businessName: '',
    tagline: '',
    whatsappNumber: '',
    estimatorRanges: {
      aluminum: { min: 0, max: 0 },
      glass: { min: 0, max: 0 },
      steel: { min: 0, max: 0 }
    }
  });
  const [loading, setLoading] = useState(true);

  // Render Backend ka URL aur Token
  const apiUrl = process.env.REACT_APP_API_URL;
  const token = localStorage.getItem('adminToken'); 

  // Purani Settings Load karna
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${apiUrl}/settings/admin`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data) setSettings(res.data);
        setLoading(false);
      } catch (err) {
        console.error("Fetch Error:", err);
        setLoading(false);
      }
    };
    fetchData();
  }, [apiUrl, token]);

  // Save Function (PUT Request)
  const handleSave = async () => {
    try {
      // Number se + ya spaces hatana taaki link sahi bane
      const cleanNumber = settings.whatsappNumber.replace(/\D/g, '');
      const updatedData = { ...settings, whatsappNumber: cleanNumber };

      // DHAYAN SE: Yahan PUT use kiya hai kyunki aapka backend PUT mang raha hai
      const res = await axios.put(`${apiUrl}/settings`, updatedData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log("Response:", res.data);
      alert('✅ Settings Ekdum Mast Save Ho Gayi!');
      window.location.reload(); 
    } catch (err) {
      console.error("Save Error:", err.response ? err.response.data : err.message);
      alert('❌ Save Nahi Hua! Ek baar Logout karke Login kijiye.');
    }
  };

  if (loading) return <div style={{padding: '50px', textAlign: 'center'}}>Loading Settings...</div>;

  return (
    <div style={{padding: '30px', background: '#f1f5f9', minHeight: '100vh', marginLeft: '260px'}}>
      <h1 style={{color: '#1e293b'}}>Business Settings ⚙️</h1>
      
      <div style={{background: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}>
        
        <div style={{marginBottom: '20px'}}>
          <label style={{fontWeight: 'bold', display: 'block', marginBottom: '8px'}}>Business Name</label>
          <input 
            type="text" 
            value={settings.businessName} 
            onChange={(e) => setSettings({...settings, businessName: e.target.value})}
            style={inputStyle}
          />
        </div>

        <div style={{marginBottom: '20px'}}>
          <label style={{fontWeight: 'bold', display: 'block', marginBottom: '8px'}}>WhatsApp Number (E.g. 917891487530)</label>
          <input 
            type="text" 
            value={settings.whatsappNumber} 
            onChange={(e) => setSettings({...settings, whatsappNumber: e.target.value})}
            style={inputStyle}
            placeholder="Dhyan se: Bina + ke 91 lagakar likhein"
          />
        </div>

        <div style={{marginBottom: '20px'}}>
          <label style={{fontWeight: 'bold', display: 'block', marginBottom: '8px'}}>Tagline</label>
          <input 
            type="text" 
            value={settings.tagline} 
            onChange={(e) => setSettings({...settings, tagline: e.target.value})}
            style={inputStyle}
          />
        </div>

        <button 
          onClick={handleSave} 
          style={{
            padding: '15px 40px', 
            background: '#2563eb', 
            color: 'white', 
            border: 'none', 
            borderRadius: '10px', 
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: 'bold',
            marginTop: '10px'
          }}
        >
          SAVE ALL CHANGES
        </button>
      </div>
    </div>
  );
};

const inputStyle = {
  width: '100%',
  padding: '12px',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  fontSize: '16px',
  boxSizing: 'border-box'
};

export default Settings;