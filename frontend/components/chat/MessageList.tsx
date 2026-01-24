'use client';

import { messageBubbleOwn, messageBubbleOther } from "../ui/styles";

interface Message {
  _id: string;
  from: {
    _id: string;
    name: string;
  };
  content: string;
  createdAt: string;
}

export default function MessageList({ messages, currentUserId }: { messages: Message[]; currentUserId?: string }) {
  
  const formatMessageDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const messageDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    if (messageDate.getTime() === today.getTime()) {
      return `Hoje, ${time}`;
    } else if (messageDate.getTime() === yesterday.getTime()) {
      return `Ontem, ${time}`;
    } else {
      const fullDate = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      return `${fullDate}, ${time}`;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {messages.map((message) => {
        const isOwn = message.from._id === currentUserId;
        return (
          <div key={message._id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
            <div className={isOwn ? messageBubbleOwn : messageBubbleOther}>
              <div className="leading-relaxed">{message.content}</div>
              <div className={`text-[10px] mt-1 opacity-70 font-medium ${isOwn ? 'text-right' : 'text-left'}`}>
                {formatMessageDate(message.createdAt)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}