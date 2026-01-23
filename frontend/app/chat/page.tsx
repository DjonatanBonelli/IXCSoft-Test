'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ChatWindow from '../../components/chat/ChatWindow';
import UserList from '../../components/chat/UserList';
import Notification from '../../components/chat/Notification';
import { useSocket } from '../../app/providers/SocketProvider';
import { useAuth } from '../../app/providers/AuthProvider';
import { api, getToken } from '../../lib/socket/api';
import { disconnectSocket } from '../../lib/socket/socket';

interface User {
  _id: string;
  name: string;
  username: string;
  online: boolean;
}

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
  const { logout, user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [activeUserId, setActiveUserId] = useState<string | null>(null);
  const [activeUserName, setActiveUserName] = useState<string>('');
  const [notification, setNotification] = useState<NotificationData | null>(null);
  const [loading, setLoading] = useState(true);

  const handleLogout = async () => {
    // Desconectar socket
    disconnectSocket();
    // Fazer logout
    await logout();
    // Redirecionar para login
    router.push('/login');
  };

  // Carregar lista de usuários
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const token = await getToken();

        if (!token) {
          router.push('/login');
          return;
        }
        
        const response = await fetch(`/api/users`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          credentials: 'include',
        });

        if (response.ok) {
          const data = await response.json();
          setUsers(data);
        } else if (response.status === 401) {
          router.push('/login');
        }
      } catch (error) {
        console.error('Erro ao carregar usuários:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, [router]);

  // Escutar eventos de socket
  useEffect(() => {
    if (!socket) return;

    const handleUserOnline = (userId: string) => {
      setUsers((prev) =>
        prev.map((user) =>
          user._id === userId ? { ...user, online: true } : user
        )
      );
    };

    const handleUserOffline = (userId: string) => {
      setUsers((prev) =>
        prev.map((user) =>
          user._id === userId ? { ...user, online: false } : user
        )
      );
    };

    const handleUsersOnline = (userIds: string[]) => {
      setUsers((prev) =>
        prev.map((user) => ({
          ...user,
          online: userIds.includes(user._id),
        }))
      );
    };

    const handleNewMessage = (notificationData: NotificationData) => {
      setNotification(notificationData);
    };

    socket.on('user:online', handleUserOnline);
    socket.on('user:offline', handleUserOffline);
    socket.on('users:online', handleUsersOnline);
    socket.on('notification:new_message', handleNewMessage);

    return () => {
      socket.off('user:online', handleUserOnline);
      socket.off('user:offline', handleUserOffline);
      socket.off('users:online', handleUsersOnline);
      socket.off('notification:new_message', handleNewMessage);
    };
  }, [socket]);

  const handleSelectUser = (userId: string, userName: string) => {
    setActiveUserId(userId);
    setActiveUserName(userName);
    setNotification(null);
  };

  if (loading) {
    return <div style={{ padding: '20px' }}>Carregando...</div>;
  }

  return (
    <div style={{ display: 'flex', height: '100vh', gap: 0, flexDirection: 'column' }}>
      {/* Header com informações do usuário e botão de logout */}
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #eee',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#f8f9fa',
        }}
      >
        <div>
          <div style={{ fontWeight: 'bold', fontSize: '16px' }}>
            {user?.name || 'Usuário'}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            @{user?.username || ''}
          </div>
        </div>
        <button
          onClick={handleLogout}
          style={{
            padding: '8px 16px',
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#c82333';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#dc3545';
          }}
        >
          Sair
        </button>
      </div>

      <div style={{ display: 'flex', flex: 1, gap: 0, overflow: 'hidden' }}>
        <UserList
          users={users}
          onSelect={handleSelectUser}
          selectedUserId={activeUserId}
        />

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {activeUserId ? (
            <ChatWindow toUserId={activeUserId} toUserName={activeUserName} />
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                color: '#666',
              }}
            >
              Selecione um usuário para começar a conversar
            </div>
          )}
        </div>
      </div>

      <Notification
        message={notification}
        onClose={() => setNotification(null)}
      />

      {!connected && (
        <div
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            backgroundColor: '#ffc107',
            color: '#000',
            padding: '12px 16px',
            borderRadius: '8px',
            fontSize: '14px',
          }}
        >
          Reconectando...
        </div>
      )}
    </div>
  );
}
