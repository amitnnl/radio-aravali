import { useState, useEffect, useMemo } from 'react';

export default function ScheduleFull() {
  const [scheduleData, setScheduleData] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(null);

  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/schedule`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setScheduleData(data.data);
          
          // Auto-select today's tab
          const today = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date());
          if (data.data[today]) {
             setActiveTab(today);
          } else {
             // Or select the first available day
             const available = Object.keys(data.data);
             if (available.length > 0) setActiveTab(available[0]);
          }
        }
      })
      .catch(err => console.error("Error fetching schedule:", err))
      .finally(() => setLoading(false));
  }, []);

  const currentShows = useMemo(() => {
    return activeTab && scheduleData[activeTab] ? scheduleData[activeTab] : [];
  }, [scheduleData, activeTab]);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-10 text-center md:text-left">
        <h2 className="text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight mb-4">Weekly Schedule</h2>
        <p className="text-slate-500 text-lg max-w-2xl">Find out when your favorite shows are live on air in the Aravali hills.</p>
      </div>

      {loading ? (
        <div className="animate-pulse bg-slate-200 h-96 rounded-3xl w-full"></div>
      ) : Object.keys(scheduleData).length > 0 ? (
        <div className="bg-white rounded-[2.5rem] p-6 md:p-10 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.05)] border border-slate-100">
          
          {/* Day Tabs */}
          <div className="flex overflow-x-auto hide-scrollbar gap-2 mb-10 pb-4 border-b border-slate-100 snap-x">
             {daysOfWeek.map(day => {
               const hasShows = scheduleData[day] && scheduleData[day].length > 0;
               const isActive = activeTab === day;
               
               if (!hasShows && !isActive) return null; // Optionally hide days with no shows
               
               return (
                 <button
                    key={day}
                    onClick={() => setActiveTab(day)}
                    className={`snap-center shrink-0 px-6 py-3 rounded-2xl font-bold transition-all ${
                      isActive 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 -translate-y-1' 
                      : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                    }`}
                 >
                    {day}
                 </button>
               );
             })}
          </div>
          
          {/* Timeline View */}
          <div className="relative border-l-2 border-slate-100 ml-4 md:ml-8 pl-8 md:pl-12 space-y-12 py-4">
             {currentShows.length > 0 ? currentShows.map((show, idx) => (
                <div key={show.id} className="relative group">
                   {/* Timeline dot */}
                   <div className="absolute -left-[45px] md:-left-[61px] top-1 w-6 h-6 rounded-full border-4 border-white bg-blue-500 shadow-sm group-hover:scale-125 transition-transform"></div>
                   
                   <div className="bg-slate-50/50 hover:bg-blue-50/50 border border-slate-100 transition-colors rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-6 items-start md:items-center">
                     
                     <div className="shrink-0 text-center md:text-left w-32 border-b md:border-b-0 md:border-r border-slate-200 pb-4 md:pb-0 md:pr-6">
                        <div className="text-xl font-bold text-blue-700">{show.start_time.substring(0, 5)}</div>
                        <div className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">UNTIL</div>
                        <div className="text-lg font-semibold text-slate-600 mt-1">{show.end_time.substring(0, 5)}</div>
                     </div>
                     
                     <div className="flex-1">
                        <h4 className="text-2xl font-bold text-slate-800 mb-2">{show.title}</h4>
                        <p className="text-slate-600 leading-relaxed mb-4">{show.description}</p>
                        {show.rj_name && (
                           <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100">
                             <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">Host</span>
                             <span className="font-bold text-slate-700 text-sm">{show.rj_name}</span>
                           </div>
                        )}
                     </div>
                   </div>
                </div>
             )) : (
                <div className="text-slate-400 font-medium pb-8 pl-4">No shows scheduled for {activeTab}.</div>
             )}
          </div>
          
        </div>
      ) : (
        <div className="py-20 text-center text-slate-500 bg-white rounded-3xl border-2 border-dashed border-slate-200">
          No schedule information available.
        </div>
      )}
    </div>
  );
}
