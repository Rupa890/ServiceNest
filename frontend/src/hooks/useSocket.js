import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const useSocket = () => {
  const { token, user, userType } = useAuth();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token || !user) return;

    // Initialize socket connection
    socketRef.current = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'] // Try websocket first, fallback to polling
    });

    socketRef.current.on('connect', () => {
      console.log('Socket connected:', socketRef.current.id);
      // Backend automatically joins rooms based on token middleware
      // but just in case we need to explicitly join (depends on backend implementation)
      if (userType === 'provider') {
        socketRef.current.emit('join-provider', user._id);
      } else {
        socketRef.current.emit('join-user', user._id);
      }
    });

    socketRef.current.on('connect_error', (err) => {
      console.error('Socket connect_error:', err);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [token, user, userType]);

  return socketRef.current;
};

export default useSocket;
