import { Server, Socket } from 'socket.io';
import { createMessage } from '../services/message.service';
import { onlineUsers } from './index';

export const chatSocket = (io: Server, socket: Socket, userId: string) => {
  // Enviar mensagem
  socket.on('message:send', async (payload: { to: string; content: string }) => {
    try {
      const { to, content } = payload;

      if (!content || !content.trim()) {
        return socket.emit('message:error', { error: 'Mensagem vazia' });
      }

      // Criar mensagem no banco de dados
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

      // Encontrar o socketId do destinatário
      const recipientSocketId = onlineUsers.get(to);
      
      console.log('Enviando mensagem:', {
        from: userId,
        to,
        recipientSocketId,
        onlineUsers: Array.from(onlineUsers.entries()),
      });
      
      // Confirmar para o remetente primeiro
      socket.emit('message:sent', messageData);

      // Enviar para o destinatário se estiver online
      if (recipientSocketId) {
        console.log('Enviando mensagem para socket:', recipientSocketId);
        io.to(recipientSocketId).emit('message:receive', messageData);
        
        // Enviar notificação para o destinatário
        io.to(recipientSocketId).emit('notification:new_message', {
          from: {
            _id: messageData.from._id,
            name: messageData.from.name,
          },
          content: messageData.content,
          conversationId: userId,
        });
      } else {
        console.log('Destinatário não está online:', to);
      }
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      socket.emit('message:error', { error: 'Erro ao enviar mensagem' });
    }
  });

  // Marcar mensagem como lida
  socket.on('message:read', async (messageId: string) => {
    try {
      await require('../services/message.service').markAsRead(messageId, userId);
      socket.emit('message:read:success', { messageId });
    } catch (error) {
      console.error('Erro ao marcar mensagem como lida:', error);
    }
  });
};

