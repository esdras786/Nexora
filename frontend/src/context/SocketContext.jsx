import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const messageCallbacksRef = useRef(new Set());

  const connect = () => {
    if (socketRef.current || !isAuthenticated) return;

    try {
      // On récupère le token depuis les headers axios (déjà géré par api.js)
      // Pour le WebSocket on passe par un endpoint dédié ou on skip si pas de token
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${wsProtocol}//127.0.0.1:8000/ws/chat/`;

      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        setIsConnected(true);
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
        }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          messageCallbacksRef.current.forEach(callback => callback(data));
        } catch (e) {
          console.error('WebSocket message parse error:', e);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        socketRef.current = null;
        // Reconnexion auto seulement si toujours authentifié
        if (isAuthenticated) {
          reconnectTimeoutRef.current = setTimeout(connect, 5000);
        }
      };

      ws.onerror = () => {
        // Silencieux en dev — le WebSocket backend n'est peut-être pas lancé
        ws.close();
      };

      socketRef.current = ws;

    } catch (e) {
      console.error('WebSocket connection failed:', e);
    }
  };

  const disconnect = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      connect();
    } else {
      disconnect();
    }
    return () => disconnect();
  }, [isAuthenticated]);

  const sendMessage = (data) => {
    if (socketRef.current && isConnected) {
      socketRef.current.send(JSON.stringify(data));
    } else {
      console.warn('WebSocket non connecté.');
    }
  };

  const onMessage = (callback) => {
    messageCallbacksRef.current.add(callback);
    return () => {
      messageCallbacksRef.current.delete(callback);
    };
  };

  return (
    <SocketContext.Provider value={{ isConnected, sendMessage, onMessage }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocketContext = () => useContext(SocketContext);