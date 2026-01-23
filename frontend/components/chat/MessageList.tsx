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
  return (
    <div className="flex flex-col gap-6">
      {messages.map((message) => {
        const isOwn = message.from._id === currentUserId;
        return (
          <div key={message._id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
            <div className={isOwn ? messageBubbleOwn : messageBubbleOther}>
              <div className="leading-relaxed">{message.content}</div>
              <div className={`text-[10px] mt-1 opacity-60 ${isOwn ? 'text-right' : 'text-left'}`}>
                Hoje, {new Date(message.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}