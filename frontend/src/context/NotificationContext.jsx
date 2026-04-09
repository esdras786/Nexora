import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from './AuthContext';
import { useSocketContext } from './SocketContext';
import api from '../services/api';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { isConnected, onMessage } = useSocketContext();
  
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
     if (!isAuthenticated) return;
     try {
        const [notifsRes, countRes] = await Promise.all([
           api.get('/notifications/'),
           api.get('/notifications/unread-count/')
        ]);
        setNotifications(notifsRes.data);
        setUnreadCount(countRes.data.unread_count);
     } catch (err) {
        console.error("Erreur chargement notifications:", err);
     }
  }, [isAuthenticated]);

  useEffect(() => {
     fetchNotifications();
  }, [fetchNotifications]);

  // Écoute du WebSocket pour les notifs temps réel
  useEffect(() => {
     if (!isConnected) return;
     const unsubscribe = onMessage((data) => {
        if (data.type === 'new_notification') {
           const notif = data.notification;
           setNotifications(prev => [notif, ...prev]);
           setUnreadCount(prev => prev + 1);
           
           // Toast de notification UI
           toast.info(`🔔 ${notif.title}\n${notif.body}`, {
              position: "top-right",
              autoClose: 5000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
           });
        }
     });
     return () => unsubscribe();
  }, [isConnected, onMessage]);

  const markAsRead = async (ids) => {
     try {
         await api.patch('/notifications/mark-read/', { ids });
         setNotifications(prev => prev.map(n => ids.includes(n.id) ? { ...n, is_read: true } : n));
         setUnreadCount(prev => Math.max(0, prev - ids.length));
     } catch (err) {
         console.error(err);
     }
  };

  const markAllAsRead = async () => {
     try {
         await api.patch('/notifications/mark-read/', { all: true });
         setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
         setUnreadCount(0);
     } catch (err) {
         console.error(err);
     }
  };

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead, fetchNotifications }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => useContext(NotificationContext);
