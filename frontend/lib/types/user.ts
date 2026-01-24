export interface User {
    _id: string;
    name: string;
    username: string;
    online: boolean;
    lastMessage?: {
      content: string;
      senderId: string;
    };
  }