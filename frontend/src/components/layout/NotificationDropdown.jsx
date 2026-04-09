import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, Info, AlertTriangle, MessageSquare, CreditCard, ExternalLink } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useNotification } from '../../context/NotificationContext';
import styles from './NotificationDropdown.module.css';

const getIconForType = (type) => {
   switch (type) {
      case 'PROJECT_APPROVED': return <Check size={16} color="var(--color-success)"/>;
      case 'PROJECT_REJECTED': return <AlertTriangle size={16} color="var(--color-danger)"/>;
      case 'NEW_MESSAGE': return <MessageSquare size={16} color="var(--color-primary)"/>;
      case 'INVESTMENT_CONFIRMED': return <CreditCard size={16} color="var(--color-success)"/>;
      default: return <Info size={16} color="var(--color-primary)"/>;
   }
};

const NotificationDropdown = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotification();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotifClick = (notif) => {
     if (!notif.is_read) {
        markAsRead([notif.id]);
     }
     setIsOpen(false);
     if (notif.action_url) {
        navigate(notif.action_url);
     }
  };

  return (
    <div className={styles.container} ref={dropdownRef}>
       <button className={styles.bellBtn} onClick={() => setIsOpen(!isOpen)}>
          <Bell size={20} />
          {unreadCount > 0 && (
             <span className={styles.badge}>
                {unreadCount > 99 ? '99+' : unreadCount}
             </span>
          )}
       </button>

       <AnimatePresence>
          {isOpen && (
             <motion.div 
               className={styles.dropdown}
               initial={{ opacity: 0, y: 10, scale: 0.95 }}
               animate={{ opacity: 1, y: 0, scale: 1 }}
               exit={{ opacity: 0, y: 10, scale: 0.95 }}
               transition={{ duration: 0.2 }}
             >
                <div className={styles.header}>
                   <h3 className={styles.title}>Notifications</h3>
                   {unreadCount > 0 && (
                      <button className={styles.markAll} onClick={markAllAsRead}>
                         Tout marquer comme lu
                      </button>
                   )}
                </div>

                <div className={styles.list}>
                   {notifications.length > 0 ? (
                      notifications.slice(0, 10).map(notif => (
                         <div 
                           key={notif.id} 
                           className={`${styles.item} ${!notif.is_read ? styles.unreadItem : ''}`}
                           onClick={() => handleNotifClick(notif)}
                         >
                            {!notif.is_read && <div className={styles.unreadDot} />}
                            <div className={styles.iconWrapper}>
                               {getIconForType(notif.type)}
                            </div>
                            <div className={styles.content}>
                               <div className={styles.itemTitle}>{notif.title}</div>
                               <div className={styles.itemBody}>{notif.body}</div>
                               <div className={styles.itemTime}>
                                 {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true, locale: fr })}
                               </div>
                            </div>
                            {notif.action_url && <ExternalLink size={14} className={styles.actionIcon} />}
                         </div>
                      ))
                   ) : (
                      <div className={styles.empty}>Aucune notification récente.</div>
                   )}
                </div>

                <div className={styles.footer}>
                   <Link to="/profil?tab=notifications" className={styles.viewAll}>Voir toutes les notifications</Link>
                </div>
             </motion.div>
          )}
       </AnimatePresence>
    </div>
  );
};

export default NotificationDropdown;
