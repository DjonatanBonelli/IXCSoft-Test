'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Socket } from 'socket.io-client';
import { getSocket, disconnectSocket, getSocketInstance } from '../../lib/socket/socket';
import { getToken } from '../../lib/socket/api';
import { useAuth } from './AuthProvider';

interface SocketContextType {
  socket: Socket | null;
  connected: boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  connected: false,
});

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const { user, isAuthenticated } = useAuth();
  
  useEffect(() => {
    let mounted = true;
  
    const initSocket = async () => {
      if (!isAuthenticated) {
        disconnectSocket();
        setSocket(null);
        setConnected(false);
        return;
      }
  
      const token = await getToken();
      if (!token || !mounted) return;
  
      const socketInstance = getSocket(token);
      console.log(socketInstance);
      socketInstance.on('connect', () => {
        if (mounted) {
          setConnected(true);
          setSocket(socketInstance);
        }
      });
  
      socketInstance.on('disconnect', () => {
        if (mounted) setConnected(false);
      });
  
      if (socketInstance.connected && mounted) {
        setConnected(true);
        setSocket(socketInstance);
      }
    };
  
    initSocket();
  
    return () => {
      mounted = false;
      disconnectSocket();
      setSocket(null);
      setConnected(false);
    };
  }, [isAuthenticated]);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}

