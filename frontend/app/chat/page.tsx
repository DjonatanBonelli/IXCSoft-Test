'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSocket } from '../../app/providers/SocketProvider';
import { getToken } from '../../lib/socket/api';
import ChatHeader from '../../components/chat/ChatHeader';
import Sidebar from '../../components/chat/Sidebar';
import ChatArea from '../../components/chat/ChatArea';
import Notification from '../../components/chat/Notification';
import ReconectingBanner from '../../components/chat/ReconectingBanner';
import { chatStyles } from '../../components/ui/styles';
import { User } from '../../lib/types/user';

interface NotificationData {
  from: {
    _id: string;
    name: string;
  };
  content: string;
  conversationId: string;
}

export default function ChatPage() {
  const router = useRouter();
  const { socket, connected } = useSocket();
  const [users, setUsers] = useState<User[]>([]);
  const [onlineIds, setOnlineIds] = useState<Set<string>>(new Set());
  const [activeUserId, setActiveUserId] = useState<string | null>(null);
  const [activeUserName, setActiveUserName] = useState<string>('');
  const [notification, setNotification] = useState<NotificationData | null>(null);
  const [loading, setLoading] = useState(true);

  // Carregar usuários
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const token = await getToken();
        if (!token) return router.push('/login');

        const res = await fetch(`/api/chat/users`, {
          headers: { Authorization: `Bearer ${token}` },
          credentials: 'include',
        });

        if (res.ok) {
          const data: User[] = await res.json();
          setUsers(data.map(u => ({ ...u, online: false })));
        } else if (res.status === 401) router.push('/login');
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadUsers();
  }, [router]);
  
  const usersWithStatus = users.map(u => ({
    ...u,
    online: onlineIds.has(u._id),
  }));

  //console.log(onlineIds )

  useEffect(() => {
    if (!socket) return;
  
    socket.emit('request:online-users');
  
    socket.on('users:online', ids => setOnlineIds(new Set(ids)));
    socket.on('user:online', id =>
      setOnlineIds(prev => new Set(prev).add(id))
    );
    socket.on('user:offline', id =>
      setOnlineIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      })
    );

    socket.on('notification:new_message', (data: NotificationData) => {
    setNotification(data);
    });
  
    return () => {
      socket.off('users:online');
      socket.off('user:online');
      socket.off('user:offline');
      socket.off('notification:new_message');
    };
  }, [socket, activeUserId]);

  const handleSelectUser = (id: string, name: string) => {
    setActiveUserId(id);
    setActiveUserName(name);
    setNotification(null);
  };

  if (loading) return <div className={chatStyles.loading}>Carregando...</div>;

  return (
    <div className={chatStyles.container}>
      <ChatHeader />
      <div className={chatStyles.main}>
      <Sidebar
          users={usersWithStatus}
          activeUserId={activeUserId}
          onSelectUser={handleSelectUser} 
          notificationFromId={notification?.from._id} 
        />
      <ChatArea
        activeUserId={activeUserId}
        activeUserName={activeUserName}
        onlineIds={onlineIds}
      />
      </div>
      <Notification message={notification} onClose={() => setNotification(null)} />
      <ReconectingBanner connected={connected} />
    </div>
  );
}
