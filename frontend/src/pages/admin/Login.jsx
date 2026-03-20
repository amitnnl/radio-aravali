import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      
      if (data.status === 'success') {
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminUser', JSON.stringify(data.user));
        navigate('/admin/dashboard');
      } else {
         setError(data.message || "Invalid credentials");
      }
    } catch (err) {
       console.error(err);
       setError("Failed to connect to server. Please ensure the backend is running.");
    } finally {
       setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 text-slate-800">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden shadow-blue-900/20">
        <div className="p-10">
           <div className="flex justify-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-tr from-blue-700 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-inner shadow-white/30">
                RA
              </div>
           </div>
           
           <h2 className="text-center text-3xl font-extrabold text-slate-900 tracking-tight mb-2">Admin Portal</h2>
           <p className="text-center text-slate-500 mb-8 font-medium">Log in to manage Aravali FM 90.4</p>
           
           {error && (
             <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium mb-6 border border-red-100 flex items-center gap-2">
                 <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 {error}
             </div>
           )}
           
           <form onSubmit={handleLogin} className="space-y-5">
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-2" htmlFor="username">Username or Email</label>
               <input 
                 id="username"
                 type="text" 
                 required
                 className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all placeholder:text-slate-400 font-medium"
                 placeholder="admin"
                 value={username}
                 onChange={(e) => setUsername(e.target.value)}
                 disabled={isLoading}
               />
             </div>
             
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-2" htmlFor="password">Password</label>
               <input 
                 id="password"
                 type="password" 
                 required
                 className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all placeholder:text-slate-400 font-medium font-mono"
                 placeholder="••••••••"
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
                 disabled={isLoading}
               />
             </div>
             
             <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-600/30 transition-all hover:-translate-y-0.5 mt-4 disabled:opacity-50 disabled:hover:translate-y-0 disabled:shadow-none flex justify-center items-center gap-2"
             >
                {isLoading ? (
                  <><span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin"></span> Authenticating...</>
                ) : 'Sign In to Dashboard'}
             </button>
           </form>
           
           <div className="mt-8 text-center">
             <a href="/" className="text-sm font-medium text-slate-500 hover:text-blue-600 transition-colors">&larr; Back to Radio Website</a>
           </div>
        </div>
      </div>
    </div>
  );
}
