'use client';

import UserList from './UserList';
import { chatStyles } from '../ui/styles';
import { User } from '../../lib/types/user';

interface SidebarProps {
  users: User[];
  activeUserId: string | null;
  onSelectUser: (id: string, name: string) => void;
  notificationFromId?: string; 
}

export default function Sidebar({ users, activeUserId, onSelectUser, notificationFromId }: SidebarProps) {
  return (
    <div className={chatStyles.sidebar}>
      <UserList 
        users={users} 
        selectedUserId={activeUserId} 
        onSelect={onSelectUser}
        notificationFromId={notificationFromId} 
      />
    </div>
  );
}
