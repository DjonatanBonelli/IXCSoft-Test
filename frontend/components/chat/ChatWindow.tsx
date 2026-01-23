'use client';

import { useEffect, useState, useRef } from 'react';
import { useSocket } from '../../app/providers/SocketProvider';
import { useAuth } from '../../app/providers/AuthProvider';
import { api, getToken } from '../../lib/socket/api';
import MessageList from './MessageList';
import { SendHorizonal } from 'lucide-react';
import { chatMain, chatInputArea, chatInput } from '../ui/styles';

interface Message {
  _id: string;
  from: {
    _id: string;
    name: string;
    username: string;
  };
  to: {
    _id: string;
    name: string;
    username: string;
  };
  content: string;
  read: boolean;
  createdAt: string;
}

export default function ChatWindow({ toUserId, toUserName }: { toUserId: string; toUserName: string }) {
  const { socket } = useSocket();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Carrega mensagens do banco 
  useEffect(() => {
    const loadMessages = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
        
        const response = await fetch(`${BACKEND_URL}/api/messages/${toUserId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          credentials: 'include',
        });

        if (response.ok) {
          const data = await response.json();
          setMessages(data);
        }
      } catch (error) {
        console.error('Erro ao carregar mensagens:', error);
      } finally {
        setLoading(false);
      }
    };

    if (toUserId) {
      loadMessages();
    }
  }, [toUserId]);

  // Escuta novas mensagens
  useEffect(() => {
    if (!socket || !socket.connected) {
      console.log('Socket não disponível ou não conectado');
      return;
    }

    console.log('Configurando listeners de mensagens para conversa:', toUserId);

    const handleReceive = (message: Message) => {
      console.log('Mensagem recebida:', message);
      // Verificar se a mensagem é para esta conversa
      if (message.from._id === toUserId || message.to._id === toUserId) {
        setMessages((prev) => {
          // Evitar duplicatas
          if (prev.some(m => m._id === message._id)) {
            console.log('Mensagem duplicada ignorada:', message._id);
            return prev;
          }
          console.log('Adicionando nova mensagem recebida');
          return [...prev, message];
        });
        scrollToBottom();
      } else {
        console.log('Mensagem ignorada - não é para esta conversa');
      }
    };

    const handleSent = (message: Message) => {
      console.log('Mensagem enviada confirmada:', message);
      // Verificar se a mensagem é pra essa conversa
      if (message.to._id === toUserId) {
        setMessages((prev) => {
          // Evitar duplicatas
          if (prev.some(m => m._id === message._id)) {
            console.log('Mensagem duplicada ignorada:', message._id);
            return prev;
          }
          console.log('Adicionando nova mensagem enviada');
          return [...prev, message];
        });
        scrollToBottom();
      }
    };

    const handleError = (error: any) => {
      console.error('Erro ao enviar mensagem:', error);
      setSending(false);
    };

    socket.on('message:receive', handleReceive);
    socket.on('message:sent', handleSent);
    socket.on('message:error', handleError);

    return () => {
      console.log('Removendo listeners de mensagens');
      socket.off('message:receive', handleReceive);
      socket.off('message:sent', handleSent);
      socket.off('message:error', handleError);
    };
  }, [socket, toUserId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!text.trim() || !socket || sending || !socket.connected) {
      console.warn('Não é possível enviar mensagem:', { socket: !!socket, connected: socket?.connected, sending });
      return;
    }

    setSending(true);
    const content = text.trim();
    setText('');

    console.log('Enviando mensagem:', { to: toUserId, content });
    
    socket.emit('message:send', {
      to: toUserId,
      content,
    });


    setTimeout(() => {
      setSending(false);
    }, 500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (loading) {
    return <div>Carregando mensagens...</div>;
  }
  return (
    <div className={chatMain}>
      {/* Header do Chat */}
      <div className="p-6 border-bottom border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center font-bold text-purple-600">
            {toUserName.charAt(0)}
          </div>
          <div>
            <h2 className="font-bold text-gray-900 leading-tight">{toUserName}</h2>
            <p className="text-xs text-green-500 flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span> Online
            </p>
          </div>
        </div>
      </div>
      
      {/* Área de Mensagens */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        <MessageList messages={messages} currentUserId={user?.id?.toString()} />
        <div ref={messagesEndRef} />
      </div>

      {/* Input de Mensagem conforme a referência */}
      <div className={chatInputArea}>
        <div className="flex-1 relative">
          <input
            className={chatInput}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Digite sua mensagem aqui..."
            disabled={sending}
          />
          <button
            onClick={sendMessage}
            disabled={!text.trim() || sending}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-900 font-bold flex items-center gap-2 hover:text-purple-600 transition-colors"
          >
            Enviar <SendHorizonal className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
