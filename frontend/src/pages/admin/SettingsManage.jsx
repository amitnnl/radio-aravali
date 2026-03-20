import { useState, useEffect } from 'react';

export default function SettingsManage() {
  const [formData, setFormData] = useState({
    streaming_url: '',
    whatsapp_number: '',
    home_banner: ''
  });
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/settings`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
           setFormData({
              streaming_url: data.data.streaming_url || '',
              whatsapp_number: data.data.whatsapp_number || '',
              home_banner: data.data.home_banner || ''
           });
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const payload = new FormData();
      payload.append('streaming_url', formData.streaming_url);
      payload.append('whatsapp_number', formData.whatsapp_number);
      
      if (formData.home_banner_file) {
         payload.append('home_banner_file', formData.home_banner_file);
      } else {
         payload.append('home_banner', formData.home_banner);
      }
      
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/settings`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        },
        body: payload
      });
      
      const data = await res.json();
      if (data.status === 'success') {
        alert('Settings updated safely! Changes take effect immediately across the app.');
      } else {
        alert('Error: ' + data.message);
      }
    } catch (err) {
      console.error(err);
      alert('Network error.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Global Settings</h1>
        <p className="text-slate-500 mt-1 font-medium">Configure internal application variables and integrations.</p>
      </div>

      {loading ? (
        <div className="bg-slate-100 animate-pulse h-64 rounded-3xl w-full"></div>
      ) : (
        <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100">
           <form onSubmit={handleSubmit} className="space-y-8">
              
              <div>
                 <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.52 19c.64-1.5 1.84-2.69 3.34-3.34C11 15 13 15 15.14 15.66c1.5.65 2.7 1.84 3.34 3.34M12 4v4m-4.24-1.76l2.83 2.83m8.48 0l-2.83 2.83M4 12h4m12 0h-4m-4.24 7.76l2.83-2.83m8.48 0l-2.83-2.83" /></svg>
                    Streaming Server
                 </h2>
                 <div className="bg-slate-50 border border-slate-100 rounded-xl p-5">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Live Radio Streaming URL</label>
                    <input 
                       type="url" 
                       name="streaming_url" 
                       required 
                       value={formData.streaming_url} 
                       onChange={handleChange} 
                       className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none transition-all font-mono text-sm text-slate-600" 
                       placeholder="https://live.radio.fm/stream" 
                    />
                    <p className="text-xs text-slate-400 mt-2 font-medium">This is the direct shoutcast/icecast source link passed to the audio player.</p>
                 </div>
              </div>
              
              <hr className="border-slate-100" />
              
              <div>
                 <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                    Contact & Socials
                 </h2>
                 <div className="bg-slate-50 border border-slate-100 rounded-xl p-5">
                    <label className="block text-sm font-bold text-slate-700 mb-2">WhatsApp Number</label>
                    <input 
                       type="text" 
                       name="whatsapp_number" 
                       required 
                       value={formData.whatsapp_number} 
                       onChange={handleChange} 
                       className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition-all font-mono text-sm text-slate-600" 
                       placeholder="+919876543210" 
                    />
                    <p className="text-xs text-slate-400 mt-2 font-medium">Include the country code without spaces. This connects the interactive request buttons.</p>
                 </div>
              </div>
              
              <div>
                 <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    Hero Section Badge / Logo
                 </h2>
                 <div className="bg-slate-50 border border-slate-100 rounded-xl p-5">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Upload Square Logo</label>
                    <input 
                       type="file" 
                       accept="image/*"
                       onChange={(e) => setFormData({ ...formData, home_banner_file: e.target.files[0], home_banner: '' })} 
                       className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200 cursor-pointer mb-3" 
                    />
                    {formData.home_banner && !formData.home_banner_file && (
                        <div className="mt-4 border border-slate-200 rounded-2xl overflow-hidden shadow-sm inline-block bg-white p-2">
                           <img src={formData.home_banner} alt="Current Logo" className="h-24 w-24 object-cover rounded-xl" />
                        </div>
                    )}
                 </div>
              </div>

              <hr className="border-slate-100" />
              
              <button disabled={isSubmitting} type="submit" className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-8 rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-70 flex items-center gap-2">
                 <span>{isSubmitting ? 'Saving Configuration...' : 'Save All Settings'}</span>
              </button>
           </form>
        </div>
      )}
    </div>
  );
}
