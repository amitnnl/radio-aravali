import { useState, useEffect, useRef } from 'react';

export default function StudioManage() {
  const [playlist, setPlaylist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  // Form State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ title: '', artist: '', file_url: '' });

  const fetchPlaylist = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/studio`);
      const data = await res.json();
      if (data.status === 'success') {
        setPlaylist(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlaylist();
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleAddSong = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/studio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.status === 'success') {
        setFormData({ title: '', artist: '', file_url: '' });
        fetchPlaylist();
      } else alert('Error: ' + data.message);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemove = async (id) => {
    if (!window.confirm('Remove from queue?')) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/studio/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
      });
      const data = await res.json();
      if (data.status === 'success') fetchPlaylist();
    } catch (err) {
      console.error(err);
    }
  };

  // PLayer functions
  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(err => {
         console.error("Audio playback failed:", err);
         alert("Cannot play this audio track. The format might be unsupported or the URL is broken.");
         setIsPlaying(false);
      });
    }
  };

  const currentTrack = playlist[currentTrackIndex];

  return (
    <div className="max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Broadcast Studio</h1>
        <p className="text-slate-500 mt-1 font-medium">Manage your auto-DJ playlist and start continuous playback.</p>
      </div>

      {/* MASTER DECK */}
      <div className="bg-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-2xl mb-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-slate-800">
           {isPlaying && <div className="h-full bg-blue-500 w-full animate-pulse shadow-[0_0_15px_#3b82f6]"></div>}
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
           <button onClick={togglePlay} className={`w-24 h-24 shrink-0 rounded-full flex items-center justify-center transition-all ${isPlaying ? 'bg-red-500 shadow-lg shadow-red-500/40 hover:bg-red-600' : 'bg-blue-600 shadow-lg shadow-blue-600/40 hover:bg-blue-700'}`}>
              {isPlaying ? (
                <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M6 5a1 1 0 011 1v12a1 1 0 11-2 0V6a1 1 0 011-1zm12 0a1 1 0 011 1v12a1 1 0 11-2 0V6a1 1 0 011-1z" clipRule="evenodd" /></svg>
              ) : (
                <svg className="w-12 h-12 ml-2" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" /></svg>
              )}
           </button>
           
           <div className="flex-1 text-center md:text-left min-w-0">
             <div className="inline-flex items-center gap-2 bg-slate-800/80 px-3 py-1 rounded-full mb-3 text-xs font-bold tracking-widest uppercase border border-slate-700">
               <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-red-500 animate-pulse' : 'bg-slate-500'}`}></div>
               {isPlaying ? 'ON AIR STAGE' : 'DECK IDLE'}
             </div>
             {playlist.length === 0 ? (
                <h2 className="text-2xl font-bold text-slate-400">Queue is empty</h2>
             ) : (
                <>
                  <h2 className="text-3xl font-black truncate">{currentTrack?.title || 'Loading...'}</h2>
                  <p className="text-xl text-blue-400 font-medium truncate mt-1">{currentTrack?.artist}</p>
                  
                  {/* Invisible Audio Element handling the real playback */}
                  {currentTrack && (
                    <audio 
                      key={currentTrack.file_url}
                      ref={audioRef}
                      src={currentTrack.file_url}
                      onEnded={() => {
                        // Automatically play next song in playlist
                        const nextIdx = (currentTrackIndex + 1) % playlist.length;
                        setCurrentTrackIndex(nextIdx);
                      }}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onError={(e) => {
                         console.error("Audio Load Error:", e);
                         setIsPlaying(false);
                      }}
                      autoPlay={isPlaying}
                    />
                  )}
                  
                  <div className="flex items-center justify-center md:justify-start gap-4 mt-6">
                     <button 
                        onClick={() => setCurrentTrackIndex(currentTrackIndex === 0 ? playlist.length - 1 : currentTrackIndex - 1)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-full transition-colors"
                     >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" /></svg>
                     </button>
                     <button 
                        onClick={() => setCurrentTrackIndex((currentTrackIndex + 1) % playlist.length)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-full transition-colors"
                     >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>
                     </button>
                  </div>
                </>
             )}
           </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        {/* ADD TO QUEUE FORM */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 lg:col-span-1">
           <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
             <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
             Add to Queue
           </h2>
           <form onSubmit={async (e) => {
              e.preventDefault();
              setIsSubmitting(true);
              
              try {
                 let res;
                 // If there's an uploaded file, use FormData payload
                 if (formData.audio_file) {
                    const payload = new FormData();
                    payload.append('title', formData.title);
                    payload.append('artist', formData.artist);
                    payload.append('audio_file', formData.audio_file);
                    
                    res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/studio`, {
                       method: 'POST',
                       headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` },
                       body: payload // No Content-Type header needed; browser boundary will construct correctly
                    });
                 } 
                 // If it's just a raw URL being passed instead
                 else {
                    res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/studio`, {
                       method: 'POST',
                       headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` },
                       body: JSON.stringify({ title: formData.title, artist: formData.artist, file_url: formData.file_url })
                    });
                 }

                 const data = await res.json();
                 if (data.status === 'success') {
                    setFormData({ title: '', artist: '', file_url: '', audio_file: null });
                    // Clear the file input visually
                    if(document.getElementById('audio_upload')) document.getElementById('audio_upload').value = null;
                    fetchPlaylist();
                 } else {
                    alert('Error: ' + data.message);
                 }
              } catch (err) {
                 console.error(err);
                 alert('Network Error while uploading song.');
              } finally {
                 setIsSubmitting(false);
              }
           }} className="space-y-4">
              <div>
                 <label className="block text-sm font-bold text-slate-700 mb-1">Track Title <span className="text-red-500">*</span></label>
                 <input type="text" name="title" required value={formData.title} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
              </div>
              <div>
                 <label className="block text-sm font-bold text-slate-700 mb-1">Artist</label>
                 <input type="text" name="artist" value={formData.artist} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
              </div>
              
              <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                 <p className="block text-sm font-bold text-indigo-900 mb-3">Audio Source (Pick One)</p>
                 
                 <div className="space-y-3">
                    {/* FILE UPLOAD */}
                    <div className="relative">
                       <input 
                         type="file" 
                         id="audio_upload"
                         accept="audio/mp3,audio/wav,audio/ogg" 
                         onChange={(e) => {
                            setFormData({ ...formData, audio_file: e.target.files[0], file_url: '' });
                         }} 
                         className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200 cursor-pointer"
                       />
                    </div>
                    
                    <div className="flex items-center gap-2">
                       <hr className="w-full border-slate-200" />
                       <span className="text-xs font-bold text-slate-400">OR</span>
                       <hr className="w-full border-slate-200" />
                    </div>
                    
                    {/* URL INPUT */}
                    <div>
                       <input 
                         type="url" 
                         name="file_url" 
                         disabled={!!formData.audio_file}
                         value={formData.file_url} 
                         onChange={(e) => setFormData({ ...formData, file_url: e.target.value })} 
                         className="w-full px-4 py-2 bg-white disabled:bg-slate-100 border border-slate-200 disabled:border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-mono text-sm disabled:text-slate-400" 
                         placeholder="https://...link_to_mp3" 
                       />
                    </div>
                 </div>
              </div>

              <button disabled={isSubmitting || (!formData.audio_file && !formData.file_url)} type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-500/30 transition-all active:scale-95 disabled:opacity-70 mt-4">
                 {isSubmitting ? 'Uploading Track...' : 'En-queue Track'}
              </button>
           </form>
           <p className="text-xs text-slate-400 font-medium mt-6 bg-slate-50 p-3 rounded-lg border border-slate-100">
             <strong>PRO TIP:</strong> If you use external encoding software (like BUTT), grab the Desktop Audio running from this browser tab to broadcast it directly to Icecast!
           </p>
        </div>
        
        {/* PLAYLIST DISPLAY */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 lg:col-span-2">
           <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
             <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
             Up Next
           </h2>
           
           {loading ? (
             <div className="h-32 bg-slate-100 rounded-xl animate-pulse"></div>
           ) : playlist.length === 0 ? (
              <p className="text-slate-500 text-center py-10 border-2 border-dashed border-slate-100 rounded-2xl">Your queue is empty.</p>
           ) : (
             <div className="space-y-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
               {playlist.map((track, index) => (
                 <div key={track.id} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${index === currentTrackIndex ? 'bg-indigo-50 border-indigo-200 shadow-sm' : 'bg-slate-50 border-slate-100 hover:border-slate-300'}`}>
                    <div className="flex items-center gap-4">
                       <span className={`font-bold w-6 text-center ${index === currentTrackIndex ? 'text-indigo-600' : 'text-slate-400'}`}>
                          {index === currentTrackIndex ? (
                             <svg className="w-5 h-5 mx-auto animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072M18.364 5.636a9 9 0 010 12.728M5.636 5.636a9 9 0 0112.728 0m-9.9 9.9a5 5 0 017.072 0" /></svg>
                          ) : (
                             index + 1
                          )}
                       </span>
                       <div>
                          <p className={`font-bold ${index === currentTrackIndex ? 'text-indigo-900' : 'text-slate-800'}`}>{track.title}</p>
                          <p className="text-sm font-medium text-slate-500">{track.artist}</p>
                       </div>
                    </div>
                    
                    <div className="flex gap-2 relative z-20">
                       <button onClick={() => setCurrentTrackIndex(index)} className="px-3 py-1.5 bg-white border border-slate-200 hover:border-blue-400 text-blue-600 rounded-lg text-sm font-bold shadow-sm transition-colors">
                          Play
                       </button>
                       <button onClick={() => handleRemove(track.id)} className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-600 text-slate-400 rounded-lg shadow-sm transition-colors">
                          <svg className="w-4 h-4 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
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
