import { useState, useEffect } from 'react';

export default function News() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/news`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setBlogs(data.data);
        }
      })
      .catch(err => console.error("Error fetching news:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-10 text-center md:text-left">
        <h2 className="text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight mb-4">Latest News & Station Updates</h2>
        <p className="text-slate-500 text-lg max-w-2xl">Stay up-to-date with what's happening at Radio Aravali, local music events, and community stories.</p>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-8">
            <div className="animate-pulse bg-slate-200 h-80 rounded-2xl w-full"></div>
            <div className="animate-pulse bg-slate-200 h-80 rounded-2xl w-full"></div>
        </div>
      ) : blogs.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-8">
          {blogs.map((blog) => (
            <article key={blog.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl transition-shadow group flex flex-col cursor-pointer">
              <div className="h-48 md:h-64 overflow-hidden relative">
                <div className="absolute inset-0 bg-blue-900/10 group-hover:bg-transparent transition-colors z-10"></div>
                <img 
                  src={blog.image_url || "https://placehold.co/800x400"} 
                  alt={blog.title} 
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-8 flex-1 flex flex-col">
                <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 mb-4 uppercase tracking-wider">
                  <span className="text-blue-600">{new Date(blog.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric'})}</span>
                  <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                  <span>By {blog.author_name}</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-3 group-hover:text-blue-600 transition-colors leading-tight">{blog.title}</h3>
                <p className="text-slate-600 leading-relaxed mb-6 line-clamp-3">{blog.content}</p>
                <div className="mt-auto">
                   <span className="inline-flex items-center gap-2 font-bold text-blue-600 group-hover:gap-3 transition-all">
                      Read Full Article <span aria-hidden="true">&rarr;</span>
                   </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center text-slate-500 bg-white rounded-3xl border-2 border-dashed border-slate-200 shadow-sm">
          No news articles available right now. Check back later!
        </div>
      )}
    </div>
  );
}
