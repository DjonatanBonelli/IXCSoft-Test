'use client';

import { useEffect, useRef, useState } from 'react';
import { useSocket } from '../../app/providers/SocketProvider';
import { useAuth } from '../../app/providers/AuthProvider';
import { getToken } from '../../lib/socket/api';
import MessageList from './MessageList';
import ChatInput from './ChatInput';
import { User } from 'lucide-react';

interface Message {
  _id: string;
  from: { _id: string; name: string; username: string };
  to: { _id: string; name: string; username: string };
  content: string;
  read: boolean;
  createdAt: string;
}

interface Props {
  toUserId: string;
  toUserName: string;
  isOnline: boolean;
}

export default function ChatWindow({ toUserId, toUserName, isOnline }: Props) {
  const { socket } = useSocket();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'end' 
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Carregar mensagens do usuário selecionado
  useEffect(() => {
    const loadMessages = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        const res = await fetch(`/api/chat/messages/${toUserId}`, {
          headers: { Authorization: `Bearer ${token}` },
          credentials: 'include',
        });

        if (res.ok) setMessages(await res.json());
      } finally {
        setLoading(false);
      }
    };

    if (toUserId) loadMessages();
  }, [toUserId]);

  useEffect(() => {
    if (!socket) return;

    const onReceive = (msg: Message) => {
      if (msg.from._id !== toUserId && msg.to._id !== toUserId) return;
      setMessages(prev =>
        prev.some(m => m._id === msg._id) ? prev : [...prev, msg]
      );
      scrollToBottom();
    };

    socket.on('message:receive', onReceive);
    socket.on('message:sent', onReceive);

    return () => {
      socket.off('message:receive', onReceive);
      socket.off('message:sent', onReceive);
    };
  }, [socket, toUserId]);

  const sendMessage = () => {
    if (!text.trim() || !socket || sending) return;
  
    setSending(true);
  
    const messageData = {
      to: toUserId,
      content: text.trim(),
    };
  
    socket.emit('message:send', messageData);

    setText('');

    setTimeout(() => setSending(false), 300);
    scrollToBottom();
  };

  if (loading) return <div>Carregando…</div>;

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <header className="px-6 py-4 border-b border-gray-200 bg-white flex items-center gap-3">
        <div>
          <img src={`https://ui-avatars.com/api/?name=${user?.name}`} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center border border-gray-200" alt={user?.name} />
        </div>
        <div className="flex flex-col">
          <strong className="text-sm font-semibold text-gray-900 leading-tight">
            {toUserName}
          </strong>
          
          <div className="flex items-center gap-1.5 mt-0.5">
            <span
              className={`w-2 h-2 rounded-full ${
                isOnline ? 'bg-green-500' : 'bg-gray-400'
              }`}
            />
            <span className="text-xs text-gray-500 font-medium">
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-4 bg-gray-100">
        <MessageList messages={messages} currentUserId={user?.id?.toString()} />
        <div ref={messagesEndRef} />
      </div>
      <ChatInput
        value={text}
        onChange={setText}
        onSend={sendMessage}
        disabled={sending}
      />
    </div>
  );
}
