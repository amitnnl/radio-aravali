import { useState, useEffect } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { Link, useOutletContext } from 'react-router-dom';

export default function Home() {
  const settings = useOutletContext();
  const [schedule, setSchedule] = useState([])
  const [loading, setLoading] = useState(true)
  const { setNowPlaying, nowPlaying, togglePlay, isPlaying } = usePlayer();

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/schedule/today`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setSchedule(data.data.schedule);
          setNowPlaying(data.data.now_playing);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [setNowPlaying]);

  const hasBanner = settings?.home_banner;

  return (
    <div className="max-w-6xl mx-auto">
      {loading ? (
          <div className="animate-pulse bg-slate-200 h-64 w-full rounded-3xl"></div>
      ) : (
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 md:p-12 shadow-2xl border border-blue-500/30 flex flex-col md:flex-row gap-10 items-center justify-between text-center md:text-left relative overflow-hidden group">
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all"></div>
            <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-blue-400/20 rounded-full blur-2xl"></div>

            <div className="relative z-10 flex-1">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md border border-white/30 text-white font-semibold px-4 py-1.5 rounded-full text-xs uppercase tracking-widest mb-6">
                <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]"></span>
                On Air Now
              </div>
              <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-4 tracking-tight leading-loose drop-shadow-md">
                {nowPlaying ? nowPlaying.title : "Radio Aravali 24/7"}
              </h2>
              <p className="text-blue-100 text-lg mb-8 max-w-xl leading-relaxed text-balance">
                {nowPlaying ? nowPlaying.description : "Streaming the freshest hits, local updates, and heart-warming talks all day long."}
              </p>
              
              <button onClick={togglePlay} className="bg-white text-blue-700 hover:bg-blue-50 font-bold py-3 px-8 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex justify-center md:justify-start items-center gap-2 mx-auto md:mx-0">
                  {isPlaying ? 'Pause Stream' : 'Listen Live Now'}
                  {isPlaying ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  ) : (
                    <svg className="w-5 h-5 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z"/></svg>
                  )}
              </button>
            </div>
            
            <div className="relative z-10 hidden md:block shrink-0">
              <div className="w-64 h-64 bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-2 border border-white/20 ring-1 ring-white/10 transform rotate-3 hover:rotate-0 transition-transform duration-500 hover:scale-105">
                  <img src={nowPlaying?.rj_image || settings?.home_banner || "https://placehold.co/400x400/0f172a/ffffff?text=Radio+Aravali"} alt="RJ / Logo" className="w-full h-full object-cover rounded-xl bg-white" />
                  {nowPlaying && <div className="absolute -bottom-4 bg-white text-blue-900 font-bold px-6 py-2 rounded-full text-sm shadow-xl right-1/2 translate-x-1/2 whitespace-nowrap border border-slate-100">{nowPlaying.rj_name}</div>}
              </div>
            </div>
          </div>
      )}

      <div className="mt-20 mb-10 flex items-center justify-between">
        <h3 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
           <svg className="w-8 h-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
           Today's Schedule
        </h3>
        <Link to="/schedule" className="text-blue-600 font-bold hover:text-blue-800 flex items-center gap-1 group">
           View Full <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
        </Link>
      </div>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {schedule.length > 0 ? schedule.map((show) => (
          <div key={show.id} className="bg-white p-6 rounded-3xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.1)] transition-all hover:-translate-y-1.5 group flex flex-col h-full">
            <div className="flex justify-between items-start mb-5">
              <div className="bg-blue-50 text-blue-600 text-xs font-bold px-3 py-1.5 rounded-lg border border-blue-100 shadow-sm">
                {show.start_time.substring(0, 5)} - {show.end_time.substring(0, 5)}
              </div>
            </div>
            <h4 className="text-xl font-bold mb-2 text-slate-800 group-hover:text-blue-700 transition-colors">{show.title}</h4>
            <p className="text-slate-500 text-sm mb-6 line-clamp-2 leading-relaxed flex-1">{show.description}</p>
            <div className="flex items-center gap-3 mt-auto pt-4 border-t border-slate-50">
                <img src={show.rj_image || "https://placehold.co/40"} alt={show.rj_name} className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm" />
                <div>
                   <span className="block text-xs text-slate-400 font-medium uppercase tracking-wider mb-0.5">Hosted by</span>
                   <span className="block text-sm font-bold text-slate-700">{show.rj_name}</span>
                </div>
            </div>
          </div>
        )) : (
          <div className="col-span-full py-16 text-center text-slate-500 bg-white rounded-3xl border-2 border-dashed border-slate-200">
            No shows scheduled for today. Check back later!
          </div>
        )}
      </div>
    </div>
  );
}
