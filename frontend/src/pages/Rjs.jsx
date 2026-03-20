import { useState, useEffect } from 'react';

export default function Rjs() {
  const [rjs, setRjs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/rjs`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setRjs(data.data);
        }
      })
      .catch(err => console.error("Error fetching RJs:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-12 text-center md:text-left">
        <h2 className="text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight mb-4">Meet Our Radio Jockeys</h2>
        <p className="text-slate-500 text-lg max-w-2xl">The voices behind the magic. Get to know the amazing hosts that bring Radio Aravali to life every single day.</p>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            <div className="animate-pulse bg-slate-200 h-96 rounded-3xl w-full"></div>
            <div className="animate-pulse bg-slate-200 h-96 rounded-3xl w-full"></div>
            <div className="animate-pulse bg-slate-200 h-96 rounded-3xl w-full"></div>
        </div>
      ) : rjs.length > 0 ? (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {rjs.map((rj) => (
            <div key={rj.id} className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-slate-100 hover:shadow-2xl hover:shadow-blue-900/10 transition-all duration-300 group flex flex-col text-center pb-8 transform hover:-translate-y-2">
               <div className="relative pt-[100%] overflow-hidden bg-slate-100 mb-6">
                 <img 
                    src={rj.image_url || "https://placehold.co/400"} 
                    alt={rj.name} 
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6 gap-3">
                    {rj.social_links?.insta && (
                       <a href={rj.social_links.insta} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white hover:text-pink-600 transition-colors">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zm0 10.162a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                       </a>
                    )}
                    {rj.social_links?.fb && (
                       <a href={rj.social_links.fb} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white hover:text-blue-600 transition-colors">
                           <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/></svg>
                       </a>
                    )}
                 </div>
               </div>
               
               <div className="px-6 flex-1 flex flex-col">
                  <h3 className="text-2xl font-bold text-slate-800 mb-2 truncate">{rj.name}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed mb-4 line-clamp-3">{rj.bio}</p>
                  
                  <div className="mt-auto pt-4 flex justify-center border-t border-slate-50">
                    <button className="text-blue-600 font-semibold text-sm hover:text-blue-800 transition-colors">View Profile</button>
                  </div>
               </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center text-slate-500 bg-white rounded-3xl border-2 border-dashed border-slate-200">
          No RJ profiles found.
        </div>
      )}
    </div>
  );
}
