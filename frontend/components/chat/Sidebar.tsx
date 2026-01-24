'use client';

import UserList from './UserList';
import { chatStyles } from '../ui/styles';

interface User {
  _id: string;
  name: string;
  username: string;
  online: boolean;
}

interface SidebarProps {
  users: User[];
  activeUserId: string | null;
  onSelectUser: (id: string, name: string) => void;
}

export default function Sidebar({ users, activeUserId, onSelectUser }: SidebarProps) {
  return (
    <div className={chatStyles.sidebar}>
      <UserList users={users} selectedUserId={activeUserId} onSelect={onSelectUser} />
    </div>
  );
}
