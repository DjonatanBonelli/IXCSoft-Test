'use client';

import { User } from "../../lib/types/user";

export default function UserList({
  users,
  onSelect,
  selectedUserId,
  notificationFromId, 
}: {
  users: User[];
  onSelect: (userId: string, userName: string) => void;
  selectedUserId?: string | null;
  notificationFromId?: string;
}) {
  if (users.length === 0) {
    return <div className="p-4 text-gray-500">Nenhum usuário encontrado</div>;
  }

  return (
    <div className="min-w-[22rem] border-r border-gray-100 flex flex-col bg-white overflow-hidden">
      <div className="flex-1 overflow-y-auto px-4 space-y-2 py-2">
        {users.map((user) => {

          const hasNotification = notificationFromId === user._id;

          return (
            <div
              key={user._id}
              onClick={() => onSelect(user._id, user.name)}
              className={`p-4 rounded-2xl cursor-pointer transition-all flex items-center gap-3 relative ${
                selectedUserId === user._id 
                  ? 'bg-blue-50 text-blue-700' 
                  : 'hover:bg-gray-50 text-gray-600'
              }`}
            >
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden border border-gray-100">
                  <img src={`https://ui-avatars.com/api/?name=${user.name}`} alt={user.name} />
                </div>
                
                {user.online && (
                  <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                )}
              </div>

              <div className="flex-1 overflow-hidden">
                <div className="flex justify-between items-center">
                  <span className="font-bold truncate">{user.name}</span>
                  
                  {hasNotification && selectedUserId !== user._id && (
                    <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>
                  )}
                </div>
                <div className="text-xs opacity-70 truncate">@{user.username}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}