import { useState, useEffect } from 'react';

export default function ScheduleManage() {
  const [scheduleData, setScheduleData] = useState({});
  const [rjs, setRjs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    rj_id: '',
    day_of_week: 'Monday',
    start_time: '',
    end_time: '',
    description: ''
  });

  const fetchSchedule = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/schedule`);
      const data = await res.json();
      if (data.status === 'success') {
        setScheduleData(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRjs = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/rjs`);
      const data = await res.json();
      if (data.status === 'success') {
        setRjs(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    Promise.all([fetchSchedule(), fetchRjs()]).finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/schedule`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      if (data.status === 'success') {
        alert('Show created successfully!');
        setFormData({ title: '', rj_id: '', day_of_week: 'Monday', start_time: '', end_time: '', description: '' });
        fetchSchedule(); // Refresh list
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
    if (!window.confirm('Are you sure you want to delete this show?')) return;
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/schedule/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
      });
      
      const data = await res.json();
      if (data.status === 'success') {
        fetchSchedule();
      } else {
        alert('Error deleting show.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Manage Schedule</h1>
        <p className="text-slate-500 mt-1 font-medium">Add, edit, or remove radio shows from the weekly timetable.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        
        {/* ADD NEW SHOW FORM */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 lg:col-span-1">
           <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
             <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
             Add New Show
           </h2>
           <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                 <label className="block text-sm font-bold text-slate-700 mb-1">Show Title <span className="text-red-500">*</span></label>
                 <input type="text" name="title" required value={formData.title} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" placeholder="Morning Vibes" />
              </div>
              
              <div>
                 <label className="block text-sm font-bold text-slate-700 mb-1">Host (RJ)</label>
                 <select name="rj_id" value={formData.rj_id} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all">
                    <option value="">No Host (Automated Playlist)</option>
                    {rjs.map(rj => (
                      <option key={rj.id} value={rj.id}>{rj.name}</option>
                    ))}
                 </select>
              </div>
              
              <div>
                 <label className="block text-sm font-bold text-slate-700 mb-1">Day of Week <span className="text-red-500">*</span></label>
                 <select name="day_of_week" required value={formData.day_of_week} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all">
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="Sunday">Sunday</option>
                 </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-sm font-bold text-slate-700 mb-1">Start <span className="text-red-500">*</span></label>
                   <input type="time" name="start_time" required value={formData.start_time} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                 </div>
                 <div>
                   <label className="block text-sm font-bold text-slate-700 mb-1">End <span className="text-red-500">*</span></label>
                   <input type="time" name="end_time" required value={formData.end_time} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                 </div>
              </div>
              
              <div>
                 <label className="block text-sm font-bold text-slate-700 mb-1">Description</label>
                 <textarea name="description" rows="3" value={formData.description} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none" placeholder="Short description about the show..."></textarea>
              </div>
              
              <button disabled={isSubmitting} type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-500/30 transition-all active:scale-95 disabled:opacity-70 mt-4">
                 {isSubmitting ? 'Saving...' : 'Create Show'}
              </button>
           </form>
        </div>
        
        {/* CURRENT SCHEDULE LIST */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 lg:col-span-2">
           <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
             <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
             Current Schedule
           </h2>
           
           {loading ? (
             <div className="animate-pulse space-y-4">
                <div className="h-16 bg-slate-100 rounded-xl"></div>
                <div className="h-16 bg-slate-100 rounded-xl"></div>
             </div>
           ) : Object.keys(scheduleData).length === 0 ? (
              <p className="text-slate-500 text-center py-10 border-2 border-dashed border-slate-100 rounded-2xl">No shows scheduled yet.</p>
           ) : (
             <div className="space-y-8">
               {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => {
                 if (!scheduleData[day]) return null;
                 return (
                   <div key={day}>
                     <h3 className="font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">{day}</h3>
                     <div className="space-y-3">
                       {scheduleData[day].map(show => (
                         <div key={show.id} className="flex flex-col sm:flex-row gap-4 items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                           <div className="flex items-center gap-4 w-full sm:w-auto">
                              <div className="bg-white px-3 py-1 rounded-md text-sm font-bold text-blue-700 border border-slate-200 shrink-0">
                                {show.start_time.substring(0,5)} - {show.end_time.substring(0,5)}
                              </div>
                              <div>
                                 <p className="font-bold text-slate-800">{show.title}</p>
                                 <p className="text-xs text-slate-500 font-medium">Host: {show.rj_name || 'None'}</p>
                              </div>
                           </div>
                           <button 
                             onClick={() => handleDelete(show.id)}
                             className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors w-full sm:w-auto justify-center flex shrink-0"
                             title="Delete Show"
                           >
                             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                           </button>
                         </div>
                       ))}
                     </div>
                   </div>
                 );
               })}
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
