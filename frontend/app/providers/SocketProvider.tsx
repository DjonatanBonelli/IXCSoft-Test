'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Socket } from 'socket.io-client';
import { getSocket, disconnectSocket, getSocketInstance } from '../../lib/socket/socket';
import { getToken } from '../../lib/socket/api';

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

  useEffect(() => {
    let mounted = true;

    const initSocket = async () => {
      const token = await getToken();
      
      if (!token || !mounted) {
        disconnectSocket();
        setSocket(null);
        setConnected(false);
        return;
      }

      const socketInstance = getSocket(token);

      if (!socketInstance || !mounted) {
        setSocket(null);
        setConnected(false);
        return;
      }

      socketInstance.on('connect', () => {
        if (mounted) {
          setConnected(true);
          setSocket(socketInstance);
        }
      });

      socketInstance.on('disconnect', () => {
        if (mounted) {
          setConnected(false);
        }
      });

      socketInstance.on('connect_error', (error) => {
        console.error('Erro de conexão socket:', error);
        if (mounted) {
          setConnected(false);
        }
      });

      // Se já estiver conectado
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
  }, []);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}

