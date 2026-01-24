import { Server, Socket } from 'socket.io';
import { createMessage } from '../services/message.service';
import { onlineUsers } from './index';

export const chatSocket = (io: Server, socket: Socket, userId: string) => {
  
  socket.on('message:send', async (payload: { to: string; content: string }) => {
    try {
      const { to, content } = payload;

      if (!content || !content.trim()) {
        return socket.emit('message:error', { error: 'Mensagem vazia' });
      }

      const message = await createMessage({
        from: userId as any,
        to: to as any,
        content: content.trim(),
        read: false,
      });

      if (!message) {
        return socket.emit('message:error', { error: 'Erro ao criar mensagem' });
      }

      const messageData = {
        _id: message._id,
        from: {
          _id: (message.from as any)?._id || userId,
          name: (message.from as any)?.name || 'Usuário',
          username: (message.from as any)?.username || '',
        },
        to: {
          _id: (message.to as any)?._id || to,
          name: (message.to as any)?.name || 'Usuário',
          username: (message.to as any)?.username || '',
        },
        content: message.content,
        read: message.read,
        createdAt: message.createdAt,
      };

      const recipientSockets = onlineUsers.get(to);
      
      const senderSockets = onlineUsers.get(userId);
      senderSockets?.forEach(socketId => {
        io.to(socketId).emit('message:sent', messageData);
      });

      if (recipientSockets && recipientSockets.size > 0) {
        recipientSockets.forEach(socketId => {

          io.to(socketId).emit('message:receive', messageData);
          
          io.to(socketId).emit('notification:new_message', {
            from: {
              _id: messageData.from._id,
              name: messageData.from.name,
            },
            content: messageData.content,
            conversationId: userId,
          });
        });
        console.log(`Mensagem enviada para ${recipientSockets.size} sockets do usuário ${to}`);
      } else {
        console.log('Destinatário não está online no momento:', to);
      }
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      socket.emit('message:error', { error: 'Erro ao enviar mensagem' });
    }
  });

  socket.on('message:read', async (messageId: string) => {
    try {
      const { markAsRead } = require('../services/message.service');
      await markAsRead(messageId, userId);
      const mySockets = onlineUsers.get(userId);
      mySockets?.forEach(socketId => {
        io.to(socketId).emit('message:read:success', { messageId });
      });
    } catch (error) {
      console.error('Erro ao marcar mensagem como lida:', error);
    }
  });
};