import { io, Socket } from 'socket.io-client';

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL;

let socket: Socket | null = null;

export const getSocket = (token: string) => {
  if (socket) {
    return socket; 
  }

  socket = io(BACKEND_URL, {
    auth: { token },
    withCredentials: true,
    transports: ['websocket', 'polling'],
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocketInstance = () => socket;
