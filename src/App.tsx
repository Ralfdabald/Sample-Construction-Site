import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './Home';
import Login from './Login';
import Dashboard from './Dashboard';
import AdminPortal from './AdminPortal';
import GenericPage from './GenericPage';
import { useLocation } from 'react-router-dom';
import { useEffect } from 'react';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin" element={<AdminPortal />} />
        <Route path="/services" element={<GenericPage />} />
        <Route path="/services/:id" element={<GenericPage />} />
        <Route path="/projects" element={<GenericPage />} />
        <Route path="/projects/:id" element={<GenericPage />} />
        <Route path="/industries" element={<GenericPage />} />
        <Route path="/industries/:id" element={<GenericPage />} />
        <Route path="/about" element={<GenericPage />} />
        <Route path="/about/:id" element={<GenericPage />} />
        <Route path="/resources" element={<GenericPage />} />
        <Route path="/resources/:id" element={<GenericPage />} />
        <Route path="/careers" element={<GenericPage />} />
        <Route path="/careers/:id" element={<GenericPage />} />
        <Route path="/contact" element={<GenericPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
