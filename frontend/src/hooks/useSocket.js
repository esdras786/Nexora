import { useState, useEffect, useCallback } from 'react';
import { useSocketContext } from '../context/SocketContext';
import api from '../services/api';

export const useSocket = (activeConversationId) => {
  const { isConnected, sendMessage, onMessage } = useSocketContext();
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState({}); // { sender_id: timestamp }

  // Charger l'historique quand on change de conversation
  useEffect(() => {
    if (activeConversationId) {
       api.get(`/messages/conversations/${activeConversationId}/messages/`)
         .then(res => setMessages(res.data))
         .catch(err => console.error("Could not load messages HTTP fallback : ", err));
    } else {
       setMessages([]);
    }
  }, [activeConversationId]);

  // Écouter le websocket
  useEffect(() => {
    const unsubscribe = onMessage((data) => {
      if (data.type === 'new_message' || data.type === 'message_ack') {
         const msg = data.message;
         // Si le message appartient à la conversation active
         if (msg.conversation_id === activeConversationId) {
            setMessages(prev => {
                // eviter doublons
                if (prev.find(m => m.id === msg.id)) return prev;
                return [...prev, msg];
            });
            // Marquer lu
            if (data.type === 'new_message') {
                sendMessage({ type: 'read_receipt', message_ids: [msg.id] });
            }
         }
      } else if (data.type === 'typing_indicator') {
         setTypingUsers(prev => ({ ...prev, [data.sender_id]: Date.now() }));
      }
    });

    return () => unsubscribe();
  }, [activeConversationId, onMessage, sendMessage]);

  // Nettoyer les indicateurs de frappe après 3s
  useEffect(() => {
     const interval = setInterval(() => {
        const now = Date.now();
        setTypingUsers(prev => {
           let updated = { ...prev };
           let changed = false;
           for (const [id, time] of Object.entries(updated)) {
               if (now - time > 3000) {
                   delete updated[id];
                   changed = true;
               }
           }
           return changed ? updated : prev;
        });
     }, 1000);
     return () => clearInterval(interval);
  }, []);

  const sendChatMessage = (receiverId, projectId, content) => {
     sendMessage({
         type: 'message',
         receiver_id: receiverId,
         project_id: projectId,
         content
     });
     
     // Optimistic update pour une UI ultra rapide
     const tempMsg = {
         id: 'temp_' + Date.now(),
         conversation_id: activeConversationId,
         sender_id: 'me', // Le comp d'affichage gèrera ça
         content,
         created_at: new Date().toISOString(),
         is_read: false
     };
     setMessages(prev => [...prev, tempMsg]);
  };

  const sendTyping = useCallback((receiverId) => {
     sendMessage({ type: 'typing', receiver_id: receiverId });
  }, [sendMessage]);

  return {
     messages,
     isConnected,
     typingUsers,
     sendChatMessage,
     sendTyping
  };
};
