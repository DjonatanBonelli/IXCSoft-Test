'use client';

import { useEffect, useState } from 'react';

interface NotificationData {
  from: {
    _id: string;
    name: string;
  };
  content: string;
  conversationId: string;
}

export default function Notification({ message, onClose }: { message: NotificationData | null; onClose?: () => void }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        if (onClose) onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message, onClose]);

  if (!message || !visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        backgroundColor: '#007bff',
        color: 'white',
        padding: '16px 20px',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        zIndex: 1000,
        minWidth: '250px',
        animation: 'slideIn 0.3s ease-out',
      }}
    >
      <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
        Nova mensagem de {message.from.name}
      </div>
      <div style={{ fontSize: '14px', opacity: 0.9 }}>{message.content}</div>
      <style jsx>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
