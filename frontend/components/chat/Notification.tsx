'use client';

import { useEffect, useState } from 'react';
import { notification, notificationTitle, notificationContent } from '../ui/styles';

interface NotificationData {
  from: {
    _id: string;
    name: string;
  };
  content: string;
  conversationId: string;
}

export default function Notification({
  message,
  onClose,
}: {
  message: NotificationData | null;
  onClose?: () => void;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        onClose?.();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message, onClose]);

  if (!message || !visible) return null;

  return (
    <div className={notification}>
      <div className={notificationTitle}>Nova mensagem de {message.from.name}</div>
      <div className={notificationContent}>{message.content}</div>
    </div>
  );
}
