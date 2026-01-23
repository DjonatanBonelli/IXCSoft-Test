import { Socket } from 'socket.io';

export const presenceSocket = (socket: Socket, userId: string) => {
  // Usuário está digitando
  socket.on('typing:start', (toUserId: string) => {
    socket.to(toUserId).emit('typing:start', userId);
  });

  socket.on('typing:stop', (toUserId: string) => {
    socket.to(toUserId).emit('typing:stop', userId);
  });
};

