'use client';

import ChatWindow from './ChatWindow';
import { chatStyles } from '../ui/styles';

interface Props {
  activeUserId: string | null;
  activeUserName: string;
  onlineIds: Set<string>;
}

export default function ChatArea({
  activeUserId,
  activeUserName,
  onlineIds,
}: Props) {
  if (!activeUserId) {
    return (
      <div className={chatStyles.chatArea}>
        <div className={chatStyles.emptyChatMessage}>
          Selecione um usuário para começar a conversar
        </div>
      </div>
    );
  }

  return (
    <div className={chatStyles.chatArea}>
      <ChatWindow
        toUserId={activeUserId}
        toUserName={activeUserName}
        isOnline={onlineIds.has(activeUserId)}
      />
    </div>
  );
}
