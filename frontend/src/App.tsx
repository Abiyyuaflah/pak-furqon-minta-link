import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import PublicLayout from './components/PublicLayout';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ServicesPage from './pages/ServicesPage';
import ExperiencePage from './pages/ExperiencePage';

import NewsPage from './pages/NewsPage';
import ArticlePage from './pages/ArticlePage';
import ContactPage from './pages/ContactPage';
import DynamicPage from './pages/DynamicPage';
import AdminLogin from './admin/AdminLogin';
import AdminLayout from './components/AdminLayout';
import ScrollToTop from './components/ScrollToTop';
import Dashboard from './admin/Dashboard';
import ClientsPage from './admin/ClientsPage';
import ConfigPage from './admin/ConfigPage';
import ExperiencePageAdmin from './admin/ExperiencePage';
import GalleryPage from './admin/GalleryPage';
import HalamanPage from './admin/HalamanPage';
import MediaPage from './admin/MediaPage';
import MessagesPage from './admin/MessagesPage';
import ProfilePage from './admin/ProfilePage';
import ServicesPageAdmin from './admin/ServicesPage';
import NewsPageAdmin from './admin/NewsPageAdmin';
import UsersPage from './admin/UsersPage';

function App() {
  useEffect(() => {
    const el = document.getElementById('loading-screen');
    if (el) {
      // If not on homepage, remove immediately
      if (window.location.pathname !== '/' && window.location.pathname !== '/index.html') {
        el.remove();
        return;
      }

      // On homepage, show for 3 seconds then exit
      setTimeout(() => {
        el.classList.add('is-exiting');
        setTimeout(() => el.remove(), 1000);
      }, 3000);
    }
  }, []);

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/tentang-kami" element={<AboutPage />} />
          <Route path="/layanan" element={<ServicesPage />} />
          <Route path="/pengalaman" element={<ExperiencePage />} />
          <Route path="/kontak" element={<ContactPage />} />
          <Route path="/berita" element={<NewsPage />} />
          <Route path="/berita/:slug" element={<ArticlePage />} />

          <Route path="/:slug" element={<DynamicPage />} />
        </Route>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="clients" element={<ClientsPage />} />
          <Route path="config" element={<ConfigPage />} />
          <Route path="experience" element={<ExperiencePageAdmin />} />
          <Route path="gallery" element={<GalleryPage />} />
          <Route path="pages" element={<HalamanPage />} />
          <Route path="media" element={<MediaPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="profile/:id" element={<ProfilePage />} />
          <Route path="services" element={<ServicesPageAdmin />} />
          <Route path="news" element={<NewsPageAdmin />} />
          <Route path="users" element={<UsersPage />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
