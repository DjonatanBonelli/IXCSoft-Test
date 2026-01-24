'use client';

import { useRouter } from 'next/navigation';
import { User, LogOut } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { disconnectSocket } from '../../lib/socket/socket';
import { chatStyles } from '../ui/styles';

export default function ChatHeader() {
  const router = useRouter();
  const { logout, user } = useAuth();

  const handleLogout = async () => {
    disconnectSocket();
    await logout();
    router.push('/login');
  };

  return (
    <div className={chatStyles.header}>
      <div className="font-bold text-lg text-gray-800 ml-4">Mensagens</div>

      <div className="flex items-center gap-3 mr-4">

        <div className="text-right flex flex-col justify-center">
          <div className="font-bold text-sm text-gray-900 leading-none">
            {user?.name || 'Usuário'}
          </div>
          <div className="text-xs text-gray-500">
            @{user?.username || ''}
          </div>
        </div>

        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center border border-gray-200">
          <User className="w-5 h-5 text-gray-600" />
        </div>

        <button
          onClick={handleLogout}
          className={chatStyles.logoutButton}
        >
          <div className="flex items-center gap-1">
            <LogOut className="w-3.5 h-3.5" />
            Sair
          </div>
        </button>
      </div>
    </div>
  );
}