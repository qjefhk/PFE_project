import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function AdminGuard({ children }) {
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    
    const checkAdmin = async () => {
      try {
        const token = localStorage.getItem('token');
        
        if (!token) {
          if (mounted) navigate('/admin/login');
          return;
        }

        const { data } = await api.get('admin-status/');
        if (!mounted) return;
        
        if (data.authenticated) {
          setIsAuthorized(true);
        } else {
          navigate('/admin/login');
        }
      } catch (error) {
        console.error('AdminGuard error:', error);
        if (mounted) navigate('/admin/login');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    
    checkAdmin();
    return () => { mounted = false; };
  }, [navigate]);

  if (loading) return <div className="loading-spinner">Vérification...</div>;
  if (!isAuthorized) return null;
  
  return <>{children}</>;
}
