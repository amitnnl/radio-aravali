import { usePlayer } from '../context/PlayerContext';

export default function GlobalPlayer() {
  const { isPlaying, togglePlay, nowPlaying, streamingUrl } = usePlayer();

  if (!streamingUrl) return null; // Wait for settings to load

  return (
    <div className="fixed bottom-4 left-4 right-4 md:bottom-8 md:left-auto md:right-8 md:w-[380px] bg-white/95 backdrop-blur-xl border border-slate-200 rounded-2xl p-3 shadow-2xl shadow-blue-900/10 z-[100] transition-all flex flex-col">
      <div className="flex items-center justify-between gap-3">
        
        {/* Left Side: Radio Info */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
           <div className="relative shrink-0">
             <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                  <path fillRule="evenodd" d="M19.5 21a3 3 0 003-3V9a3 3 0 00-3-3h-5.379a.75.75 0 01-.53-.22L11.47 3.66A2.25 2.25 0 009.879 3H4.5a3 3 0 00-3 3v12a3 3 0 003 3h15z" clipRule="evenodd" />
                </svg>
             </div>
             {isPlaying && <span className="absolute -top-1 -right-1 flex h-3 w-3">
               <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
               <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
             </span>}
           </div>
           
           <div className="min-w-0 flex-1">
             <p className="font-bold text-slate-800 truncate text-sm">
               {nowPlaying ? nowPlaying.title : "Radio Aravali"}
             </p>
             <p className={"text-[10px] font-bold uppercase tracking-wider mt-0.5 flex gap-1 items-center " + (isPlaying ? "text-red-500" : "text-blue-600")}>
               {isPlaying ? 
                 <><span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse hidden sm:inline-block"></span> Live On Air</> 
                 : "90.4 FM Ready"
               }
             </p>
           </div>
        </div>

        {/* Right Side: Play/Pause Button */}
        <div className="flex items-center justify-center shrink-0">
          <button 
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-xl hover:scale-105 active:scale-95 ${isPlaying ? 'bg-slate-800 hover:bg-slate-900 text-white shadow-slate-900/20' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/40'}`}
          >
            {isPlaying ? (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path fillRule="evenodd" d="M6.75 5.25a.75.75 0 01.75-.75H9a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H7.5a.75.75 0 01-.75-.75V5.25zm7.5 0A.75.75 0 0115 4.5h1.5a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H15a.75.75 0 01-.75-.75V5.25z" clipRule="evenodd" />
              </svg>              
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 ml-1">
                <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
              </svg>
            )}
          </button>
        </div>
      </div>
        
      {/* Hidden Audio Element and controls (moved to a bottom strip) */}
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100/50">
         <div className="flex items-center gap-2 text-slate-400">
             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
               <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 001.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06zM18.584 5.106a.75.75 0 011.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 11-1.06-1.06 8.25 8.25 0 000-11.668.75.75 0 010-1.06z" />
               <path d="M15.932 7.757a.75.75 0 011.061 0 6 6 0 010 8.486.75.75 0 01-1.06-1.061 4.5 4.5 0 000-6.364.75.75 0 010-1.06z" />
             </svg>
             <input type="range" className="w-20 md:w-24 accent-blue-600 h-1" min="0" max="1" step="0.05" defaultValue="0.8" onChange={(e) => {
                const audio = document.getElementById('radio-stream');
                if (audio) audio.volume = e.target.value;
             }} />
         </div>
         <div className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Global Stream</div>
         
         {/* Invisible audio element handling the stream behind the scenes */}
         {streamingUrl && (
           <audio 
              id="radio-stream"
              src={streamingUrl} 
              autoPlay={isPlaying} 
              ref={(audio) => {
                if (audio) {
                  isPlaying ? audio.play().catch(e => console.log(e)) : audio.pause();
                }
              }} 
            />
         )}
      </div>
    </div>
  );
}
