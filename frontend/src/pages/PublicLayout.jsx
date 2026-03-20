import { Outlet, Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { usePlayer } from '../context/PlayerContext';

export default function PublicLayout() {
  const [settings, setSettings] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { setStreamingUrl } = usePlayer();
  const location = useLocation();

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/settings`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setSettings(data.data);
          setStreamingUrl(data.data.streaming_url);
        }
      })
      .catch(err => console.error("Settings error:", err));
  }, [setStreamingUrl]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* HEADER */}
      <header className="bg-white/95 backdrop-blur-lg shadow-sm py-4 px-4 md:px-8 xl:px-12 flex justify-between items-center sticky top-0 z-50 transition-all">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-tr from-blue-700 to-indigo-500 rounded-2xl flex items-center justify-center text-white font-black text-xl md:text-2xl shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300">
              RA
            </div>
            <div>
               <h1 className="text-xl md:text-2xl font-black tracking-tight text-slate-900 group-hover:text-blue-700 transition-colors">
                 Radio Aravali
               </h1>
               <div className="text-[10px] md:text-xs font-bold text-blue-600 tracking-widest uppercase mt-0.5">FM 90.4 MHz</div>
            </div>
          </Link>
        </div>
        
        {/* DESKTOP NAV */}
        <nav className="hidden md:flex gap-2 lg:gap-8 font-bold text-sm bg-slate-100/80 rounded-full px-6 py-2">
          <Link to="/" className={`px-4 py-2 rounded-full transition-all ${location.pathname==='/' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-900'}`}>Home</Link>
          <Link to="/schedule" className={`px-4 py-2 rounded-full transition-all ${location.pathname==='/schedule' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-900'}`}>Schedule</Link>
          <Link to="/rjs" className={`px-4 py-2 rounded-full transition-all ${location.pathname==='/rjs' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-900'}`}>RJs</Link>
          <Link to="/news" className={`px-4 py-2 rounded-full transition-all ${location.pathname==='/news' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-900'}`}>News</Link>
        </nav>
        
        <div className="flex items-center gap-2 md:gap-4">
           {settings?.whatsapp_number && (
             <a href={`https://wa.me/${settings.whatsapp_number.replace('+','')}`} target="_blank" rel="noreferrer" className="hidden lg:flex items-center gap-2 text-white font-bold text-sm bg-green-500 hover:bg-green-600 shadow-lg shadow-green-500/30 transition-colors px-6 py-3 rounded-full">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 0C5.385 0 0 5.384 0 12.031C0 14.664 1.258 17.5 2.5 19.468L.5 24L5.352 22.378C7.518 23.475 9.475 24 12.031 24C18.677 24 24 18.616 24 11.968c0-6.646-5.385-12.031-12.031-12.031zM11.969 22.126h-.22c-1.92 0-3.329-1.01-4.708-1.571l-3.374 1.139L4.852 18.5c-.813-1.427-1.745-3.34-1.745-6.5C3.107 6.43 7.502 2.067 11.969 2.067c4.464 0 8.868 4.363 8.868 9.933c0 5.567-4.404 9.933-8.868 9.933zm4.814-6.426c-.266-.134-1.576-.777-1.821-.866-.245-.09-.425-.134-.602.134-.179.267-.69 .866-.846 1.042-.156.176-.312.198-.578.064-1.554-.78-2.585-1.458-3.535-3.08-.245-.418-.468-.691-.18-.949.124-.112.268-.313.402-.47.134-.157.178-.268.267-.449.088-.178.045-.335-.022-.469-.067-.134-.602-1.459-.824-1.996-.217-.52-.439-.45-.602-.459-.153-.008-.332-.011-.511-.011-.178 0-.469.067-.714.335-.245.267-.936.915-.936 2.235 0 1.319.957 2.597 1.091 2.775.134.179 1.884 2.875 4.568 4.032.639.277 1.137.442 1.523.565.642.203 1.226.174 1.688.106.522-.078 1.576-.645 1.799-1.27.222-.625.222-1.159.155-1.27-.066-.112-.244-.178-.51-.312z"/></svg>
                Request Song
             </a>
           )}
           <Link to="/admin" className="hidden sm:flex text-slate-400 hover:text-blue-600 transition-colors p-2 bg-slate-100 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
           </Link>
           
           {/* MOBILE MENU TOGGLE */}
           <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden p-2 text-slate-700 bg-slate-100 rounded-full">
              {isMobileMenuOpen ? (
                 <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              ) : (
                 <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" /></svg>
              )}
           </button>
        </div>
      </header>
      
      {/* MOBILE DROP-DOWN */}
      <div className={`md:hidden absolute w-full bg-white shadow-xl z-40 transition-transform origin-top duration-300 ${isMobileMenuOpen ? 'scale-y-100 opacity-100' : 'scale-y-0 opacity-0 pointer-events-none'}`}>
         <nav className="flex flex-col p-6 space-y-4">
            <Link to="/" className="text-xl font-bold text-slate-800">Home</Link>
            <Link to="/schedule" className="text-xl font-bold text-slate-800">Schedule</Link>
            <Link to="/rjs" className="text-xl font-bold text-slate-800">Radio Jockeys</Link>
            <Link to="/news" className="text-xl font-bold text-slate-800">News</Link>
            {settings?.whatsapp_number && (
               <a href={`https://wa.me/${settings.whatsapp_number.replace('+','')}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 justify-center text-white font-bold bg-green-500 rounded-xl py-4 mt-4">
                  Request Song on WhatsApp
               </a>
            )}
            <Link to="/admin" className="text-blue-600 font-bold mt-4 pt-4 border-t border-slate-100">Admin Login</Link>
         </nav>
      </div>

      <main className="flex-1 w-full px-4 md:px-8 xl:px-12 py-8 pb-40">
        <Outlet context={settings} />
      </main>
    </div>
  );
}
