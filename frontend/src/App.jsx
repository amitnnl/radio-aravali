import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { PlayerProvider } from './context/PlayerContext';
import GlobalPlayer from './components/GlobalPlayer';
import PublicLayout from './pages/PublicLayout';
import Home from './pages/Home';
import News from './pages/News';
import Rjs from './pages/Rjs';
import ScheduleFull from './pages/ScheduleFull';
import Login from './pages/admin/Login';
import DashboardLayout from './pages/admin/DashboardLayout';
import DashboardHome from './pages/admin/DashboardHome';
import StudioManage from './pages/admin/StudioManage';
import ScheduleManage from './pages/admin/ScheduleManage';
import RjManage from './pages/admin/RjManage';
import NewsManage from './pages/admin/NewsManage';
import SettingsManage from './pages/admin/SettingsManage';

function App() {
  return (
    <PlayerProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Website Routes */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="schedule" element={<ScheduleFull />} />
            <Route path="rjs" element={<Rjs />} />
            <Route path="news" element={<News />} />
          </Route>
          
          {/* Secure Admin Routes */}
          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin" element={<DashboardLayout />}>
             <Route index element={<DashboardHome />} />
             <Route path="dashboard" element={<DashboardHome />} />
             <Route path="studio" element={<StudioManage />} />
             <Route path="schedule" element={<ScheduleManage />} />
             <Route path="rjs" element={<RjManage />} />
             <Route path="news" element={<NewsManage />} />
             <Route path="settings" element={<SettingsManage />} />
          </Route>
        </Routes>
        
        {/* Render the global player outside the Routes so it NEVER unmounts during navigation */}
        <GlobalPlayer />
        
      </BrowserRouter>
    </PlayerProvider>
  );
}

export default App;
