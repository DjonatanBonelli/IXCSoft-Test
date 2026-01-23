import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { chatSocket } from './chat.socket';
import { presenceSocket } from './presence.socket';

// Armazenar usuários online
export const onlineUsers = new Map<string, string>(); // userId -> socketId

export const initSocket = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
    },
  });

  // Middleware de autenticação
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Token não fornecido'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
      socket.data.userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error('Token inválido'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId;

    // Registrar usuário como online
    onlineUsers.set(userId, socket.id);
    
    // Notificar outros usuários que este usuário está online
    socket.broadcast.emit('user:online', userId);

    // Enviar lista de usuários online para o novo usuário
    const onlineUserIds = Array.from(onlineUsers.keys());
    socket.emit('users:online', onlineUserIds);

    // Configurar handlers de chat
    chatSocket(io, socket, userId);

    // Configurar handlers de presença
    presenceSocket(socket, userId);

    // Desconexão
    socket.on('disconnect', () => {
      onlineUsers.delete(userId);
      socket.broadcast.emit('user:offline', userId);
    });
  });

  return io;
};
