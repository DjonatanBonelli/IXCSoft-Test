'use client';

import { SendHorizonal } from 'lucide-react';
import { chatInputArea, chatInput } from '../ui/styles';

interface ChatInputProps {
  value: string;
  onSend: () => void;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export default function ChatInput({
  value,
  onChange,
  onSend,
  disabled,
}: ChatInputProps) {
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault(); 
      if (value.trim() && !disabled) {
        onSend();
      }
    }
  };

  return (
    <div className={chatInputArea}>
      <div className="relative flex-1">
        <textarea
          className={`${chatInput} resize-none w-full pr-20`}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown} 
          placeholder="Digite sua mensagem..."
          disabled={disabled}
        />

        <button
          onClick={onSend}
          disabled={!value.trim() || disabled}
          className="absolute right-3 top-1/2 -translate-y-1/2
                     flex items-center gap-2 font-semibold
                     text-gray-700 hover:text-purple-600
                     disabled:opacity-40 transition-colors"
        >
          Enviar <SendHorizonal className="size-5" />
        </button>
      </div>
    </div>
  );
}