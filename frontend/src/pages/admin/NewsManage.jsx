import { useState, useEffect } from 'react';

export default function NewsManage() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    image_url: '',
    content: ''
  });

  const fetchNews = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/news`);
      const data = await res.json();
      if (data.status === 'success') {
        setNews(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEdit = (article) => {
    setEditingId(article.id);
    setFormData({
      title: article.title,
      content: article.content,
      image_url: article.image_url || '',
      image_file: null
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({ title: '', image_url: '', content: '', image_file: null });
    if(document.getElementById('news_image_upload')) document.getElementById('news_image_upload').value = null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const url = editingId 
        ? `${import.meta.env.VITE_API_URL}/api/admin/news/${editingId}`
        : `${import.meta.env.VITE_API_URL}/api/admin/news`;
        
      const payload = new FormData();
      payload.append('title', formData.title);
      payload.append('content', formData.content);
      
      if (formData.image_file) {
         payload.append('image_file', formData.image_file);
      } else if (formData.image_url) {
         payload.append('image_url', formData.image_url);
      }
        
      const res = await fetch(url, {
        method: 'POST', // Use POST for both Create and Update due to multipart logic
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        },
        body: payload
      });
      
      const data = await res.json();
      if (data.status === 'success') {
        alert(editingId ? 'News updated successfully!' : 'News article published successfully!');
        cancelEdit();
        fetchNews(); // Refresh list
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
    if (!window.confirm('Are you sure you want to delete this article?')) return;
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/news/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
      });
      
      const data = await res.json();
      if (data.status === 'success') {
        fetchNews();
      } else {
        alert('Error deleting news.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Manage News & Blogs</h1>
        <p className="text-slate-500 mt-1 font-medium">Publish new updates, station news, or community stories.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 items-start">
        
        {/* ADD NEW ARTICLE FORM */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 lg:sticky lg:top-8">
           <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
             <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
             {editingId ? 'Edit Article' : 'Write Article'}
           </h2>
           <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                 <label className="block text-sm font-bold text-slate-700 mb-1">Headline <span className="text-red-500">*</span></label>
                 <input type="text" name="title" required value={formData.title} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition-all" placeholder="Enter an engaging title..." />
              </div>
              
              <div className="bg-green-50/50 p-3 rounded-xl border border-green-100 mb-2">
                 <label className="block text-sm font-bold text-green-900 mb-2">Upload Cover Image</label>
                 <input 
                   type="file" 
                   id="news_image_upload"
                   accept="image/*" 
                   onChange={(e) => setFormData({ ...formData, image_file: e.target.files[0], image_url: '' })} 
                   className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-green-100 file:text-green-800 hover:file:bg-green-200 cursor-pointer"
                 />
                 <div className="text-center my-2 text-xs font-bold text-slate-400">OR URL</div>
                 <input type="text" name="image_url" disabled={!!formData.image_file} value={formData.image_url} onChange={handleChange} className="w-full px-4 py-2 bg-white disabled:bg-slate-100 border border-slate-200 disabled:border-slate-100 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition-all text-sm" placeholder="https://..." />
              </div>
              
              <div>
                 <label className="block text-sm font-bold text-slate-700 mb-1">Article Content <span className="text-red-500">*</span></label>
                 <textarea name="content" required rows="10" value={formData.content} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition-all resize-none" placeholder="Write your story here..."></textarea>
              </div>
              
              <div className="flex gap-3 mt-4">
                <button disabled={isSubmitting} type="submit" className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-green-500/30 transition-all active:scale-95 disabled:opacity-70">
                   {isSubmitting ? 'Saving...' : (editingId ? 'Update Article' : 'Publish Article')}
                </button>
                {editingId && (
                  <button type="button" onClick={cancelEdit} className="px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 rounded-xl transition-all">
                     Cancel
                  </button>
                )}
              </div>
           </form>
        </div>
        
        {/* CURRENT NEWS LIST */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
           <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
             <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" /></svg>
             Published Articles
           </h2>
           
           {loading ? (
             <div className="space-y-4">
                <div className="h-32 bg-slate-100 rounded-xl animate-pulse"></div>
                <div className="h-32 bg-slate-100 rounded-xl animate-pulse"></div>
             </div>
           ) : news.length === 0 ? (
              <p className="text-slate-500 text-center py-10 border-2 border-dashed border-slate-100 rounded-2xl">No news articles published.</p>
           ) : (
             <div className="space-y-4">
               {news.map(article => (
                  <div key={article.id} className="border border-slate-100 p-4 rounded-2xl flex flex-col hover:bg-slate-50 transition-colors group">
                     {article.image_url && (
                        <div className="h-32 w-full rounded-xl overflow-hidden mb-3 bg-slate-100">
                           <img src={article.image_url} alt="Cover" className="w-full h-full object-cover" />
                        </div>
                     )}
                     <div className="mb-3">
                        <div className="flex justify-between items-start gap-4">
                           <h4 className="font-bold text-slate-800 leading-tight flex-1">{article.title}</h4>
                           <div className="flex items-center gap-1 shrink-0">
                               <button 
                                  onClick={() => handleEdit(article)}
                                  className="text-slate-400 hover:bg-slate-200 hover:text-slate-700 p-1.5 rounded-lg transition-colors text-sm font-medium"
                                  title="Edit Article"
                               >
                                  Edit
                               </button>
                               <button 
                                  onClick={() => handleDelete(article.id)}
                                  className="text-red-400 hover:bg-red-50 hover:text-red-600 p-1.5 rounded-lg transition-colors"
                                  title="Delete Article"
                               >
                                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                               </button>
                           </div>
                        </div>
                        <p className="text-xs text-slate-400 font-medium mt-1">Published {new Date(article.published_at).toLocaleDateString()}</p>
                     </div>
                     <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">{article.content}</p>
                  </div>
               ))}
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
