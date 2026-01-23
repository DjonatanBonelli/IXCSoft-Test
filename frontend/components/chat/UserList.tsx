'use client';

interface User {
  _id: string;
  name: string;
  username: string;
  online: boolean;
}

export default function UserList({
  users,
  onSelect,
  selectedUserId,
}: {
  users: User[];
  onSelect: (userId: string, userName: string) => void;
  selectedUserId?: string | null;
}) {
  if (users.length === 0) {
    return <div style={{ padding: '16px' }}>Nenhum usuário encontrado</div>;
  }

  return (
    <div className="w-80 border-r border-gray-100 flex flex-col bg-white">
      <div className="p-6 font-black text-2xl text-gray-900 tracking-tight">Mensagens</div>
      <div className="flex-1 overflow-y-auto px-4 space-y-2">
        {users.map((user) => (
          <div
            key={user._id}
            onClick={() => onSelect(user._id, user.name)}
            className={`p-4 rounded-2xl cursor-pointer transition-all flex items-center gap-3 ${
              selectedUserId === user._id ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50 text-gray-600'
            }`}
          >
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden">
                <img src={`https://ui-avatars.com/api/?name=${user.name}&background=random`} alt={user.name} />
              </div>
              {user.online && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>}
            </div>
            <div className="flex-1 overflow-hidden">
              <div className="font-bold truncate">{user.name}</div>
              <div className="text-xs opacity-70 truncate">@{user.username}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}