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
        // First check localStorage for quick admin check
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        
        if (!token) {
          if (mounted) navigate('/admin/login');
          return;
        }
        
        // If user is stored and is admin, allow access immediately
        if (storedUser) {
          const user = JSON.parse(storedUser);
          if (user.type === 'admin') {
            if (mounted) {
              setIsAuthorized(true);
              setLoading(false);
            }
            return;
          }
        }
        
        // Otherwise verify with backend
        const { data } = await api.get('admin-status/', { withCredentials: true });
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
