import { useState, useEffect } from 'react';

export default function RjManage() {
  const [rjs, setRjs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    image_url: '',
    insta: '',
    fb: '',
    twitter: ''
  });

  const fetchRjs = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/rjs`);
      const data = await res.json();
      if (data.status === 'success') {
        setRjs(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchRjs();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEdit = (rj) => {
    setEditingId(rj.id);
    setFormData({
      name: rj.name,
      bio: rj.bio || '',
      image_url: rj.image_url || '',
      insta: rj.social_links?.insta || '',
      fb: rj.social_links?.fb || '',
      twitter: rj.social_links?.twitter || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({ name: '', bio: '', image_url: '', insta: '', fb: '', twitter: '', image_file: null });
    if(document.getElementById('image_upload')) document.getElementById('image_upload').value = null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const url = editingId 
        ? `${import.meta.env.VITE_API_URL}/api/admin/rjs/${editingId}`
        : `${import.meta.env.VITE_API_URL}/api/admin/rjs`;
        
      const payload = new FormData();
      payload.append('name', formData.name);
      payload.append('bio', formData.bio);
      payload.append('insta', formData.insta);
      payload.append('fb', formData.fb);
      payload.append('twitter', formData.twitter);
      
      if (formData.image_file) {
         payload.append('image_file', formData.image_file);
      } else if (formData.image_url) {
         payload.append('image_url', formData.image_url);
      }
        
      const res = await fetch(url, {
        method: 'POST', // Use POST for both Create and Update due to multipart form differences in PHP
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        },
        body: payload
      });
      
      const data = await res.json();
      if (data.status === 'success') {
        alert(editingId ? 'RJ profile updated successfully!' : 'RJ profile created successfully!');
        cancelEdit();
        fetchRjs(); // Refresh list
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

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this RJ? This action cannot be undone.')) return;
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/rjs/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
      });
      
      const data = await res.json();
      if (data.status === 'success') {
        fetchRjs();
      } else {
        alert('Error deleting RJ.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Manage Radio Jockeys</h1>
        <p className="text-slate-500 mt-1 font-medium">Add, manage, or remove host profiles and their social links.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        
        {/* ADD NEW RJ FORM */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 lg:col-span-1">
           <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
             <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>
             {editingId ? 'Edit RJ Profile' : 'Add New RJ'}
           </h2>
           <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                 <label className="block text-sm font-bold text-slate-700 mb-1">Name <span className="text-red-500">*</span></label>
                 <input type="text" name="name" required value={formData.name} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all" placeholder="RJ Kabir" />
              </div>
              
              <div className="bg-purple-50/50 p-3 rounded-xl border border-purple-100 mb-2">
                 <label className="block text-sm font-bold text-purple-900 mb-2">Upload Profile Image</label>
                 <input 
                   type="file" 
                   id="image_upload"
                   accept="image/*" 
                   onChange={(e) => setFormData({ ...formData, image_file: e.target.files[0], image_url: '' })} 
                   className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-purple-100 file:text-purple-700 hover:file:bg-purple-200 cursor-pointer"
                 />
                 <div className="text-center my-2 text-xs font-bold text-slate-400">OR URL</div>
                 <input type="text" name="image_url" disabled={!!formData.image_file} value={formData.image_url} onChange={handleChange} className="w-full px-4 py-2 bg-white disabled:bg-slate-100 border border-slate-200 disabled:border-slate-100 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all text-sm" placeholder="https://..." />
              </div>

              <div>
                 <label className="block text-sm font-bold text-slate-700 mb-1">Instagram URL</label>
                 <input type="text" name="insta" value={formData.insta} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all" placeholder="https://instagram.com/..." />
              </div>
              
              <div>
                 <label className="block text-sm font-bold text-slate-700 mb-1">Biography</label>
                 <textarea name="bio" rows="4" value={formData.bio} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all resize-none" placeholder="Host of the evening show..."></textarea>
              </div>
              
              <div className="flex gap-3 mt-4">
                <button disabled={isSubmitting} type="submit" className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-purple-500/30 transition-all active:scale-95 disabled:opacity-70">
                   {isSubmitting ? 'Saving...' : (editingId ? 'Update Profile' : 'Create Profile')}
                </button>
                {editingId && (
                  <button type="button" onClick={cancelEdit} className="px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 rounded-xl transition-all">
                     Cancel
                  </button>
                )}
              </div>
           </form>
        </div>
        
        {/* CURRENT RJS LIST */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 lg:col-span-2">
           <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
             <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
             Current RJ Directory
           </h2>
           
           {loading ? (
             <div className="grid sm:grid-cols-2 gap-4">
                <div className="h-32 bg-slate-100 rounded-xl animate-pulse"></div>
                <div className="h-32 bg-slate-100 rounded-xl animate-pulse"></div>
             </div>
           ) : rjs.length === 0 ? (
              <p className="text-slate-500 text-center py-10 border-2 border-dashed border-slate-100 rounded-2xl">No radio jockeys found.</p>
           ) : (
             <div className="grid sm:grid-cols-2 gap-4">
               {rjs.map(rj => (
                  <div key={rj.id} className="border border-slate-100 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow flex flex-col bg-slate-50/50">
                    <div className="p-4 flex gap-4 items-center">
                       <img src={rj.image_url || "https://placehold.co/100"} alt="RJ" className="w-16 h-16 rounded-full object-cover shadow-sm bg-white" />
                       <div className="flex-1">
                          <h4 className="font-bold text-slate-800">{rj.name}</h4>
                          <div className="flex gap-2 mt-1">
                            {rj.social_links?.insta && <span className="text-xs bg-pink-100 text-pink-700 px-2 py-0.5 rounded-full font-medium">Insta</span>}
                            {rj.social_links?.fb && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">FB</span>}
                          </div>
                       </div>
                    </div>
                    <div className="p-4 border-t border-slate-100 bg-white mt-auto flex justify-between items-center">
                       <button onClick={() => handleEdit(rj)} className="text-slate-400 font-medium text-sm hover:text-slate-700 transition-colors">Edit</button>
                       <button 
                          onClick={() => handleDelete(rj.id)}
                          className="text-red-500 hover:bg-red-50 px-3 py-1 rounded-lg text-sm font-medium transition-colors"
                       >
                          Delete
                       </button>
                    </div>
                  </div>
               ))}
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
