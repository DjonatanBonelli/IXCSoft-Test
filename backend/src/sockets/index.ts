import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { chatSocket } from './chat.socket'; 

export const onlineUsers = new Map<string, Set<string>>();

export const initSocket = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || "*",
      credentials: true,
    },
  });

  // Middleware de Autenticação
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Token não fornecido'));

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
      socket.data.userId = decoded.userId;
      next();
    } catch {
      next(new Error('Token inválido'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId;

    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());

      socket.broadcast.emit('user:online', userId);
    }
    
    onlineUsers.get(userId)!.add(socket.id);

    socket.emit('users:online', Array.from(onlineUsers.keys()));

    socket.on('request:online-users', () => {
      socket.emit('users:online', Array.from(onlineUsers.keys()));
    });

    socket.on('disconnect', () => {
      const userSockets = onlineUsers.get(userId);
      
      if (userSockets) {
        userSockets.delete(socket.id);
        
        if (userSockets.size === 0) {
          onlineUsers.delete(userId);
          socket.broadcast.emit('user:offline', userId);
        }
      }
    });

    chatSocket(io, socket, userId); 
  });

  return io;
};